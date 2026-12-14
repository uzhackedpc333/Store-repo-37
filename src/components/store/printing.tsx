import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Printer, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal, ProductThumb } from './common';
import { money, dateTimeFull, quantity } from '@/lib/store/domain';
import { productLink } from '@/lib/store/passport';
import type { Product, Sale, Settings } from '@/lib/store/types';

// Prints in an isolated iframe once QR images and barcode bars exist, so the modal and app never leak into the page.
async function printStaged(root: HTMLElement, pageCss = '') {
  const deadline = Date.now() + 3000;
  const ready = () => Array.from(root.querySelectorAll('img')).every((i) => i.getAttribute('src') && i.complete) && Array.from(root.querySelectorAll('svg.label-barcode')).every((v) => v.childElementCount > 0);
  while (!ready() && Date.now() < deadline) await new Promise((r) => setTimeout(r, 60));
  const clone = root.cloneNode(true) as HTMLElement;
  clone.classList.remove('print-staging');
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(frame);
  const doc = frame.contentDocument!;
  const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"],style')).map((n) => n.outerHTML).join('');
  doc.open();
  doc.write(`<!doctype html><html><head>${styles}${pageCss ? `<style>${pageCss}</style>` : ''}</head><body>${clone.outerHTML}</body></html>`);
  doc.close();
  await new Promise<void>((resolve) => {
    const links = Array.from(doc.querySelectorAll('link[rel="stylesheet"]')) as HTMLLinkElement[];
    let left = links.length; if (!left) return resolve();
    const done = () => { if (--left <= 0) resolve(); };
    links.forEach((l) => { l.onload = done; l.onerror = done; });
    setTimeout(resolve, 1500);
  });
  const imgs = Array.from(doc.images);
  await Promise.all(imgs.map((i) => i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r; })));
  frame.contentWindow!.focus();
  frame.contentWindow!.print();
  setTimeout(() => frame.remove(), 1000);
}
function Codes({ product, qr, barcode, barcodeText = true }: { product: Product; qr: boolean; barcode: boolean; barcodeText?: boolean }) {
  const [url, setUrl] = useState('');
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    let active = true;
    if (qr) {
      import('qrcode')
        .then((m) => m.toDataURL(productLink(product.qr_id, import.meta.env['VITE_PUBLIC_SITE_URL'] || (/^localhost$|^127\.0\.0\.1$/.test(window.location.hostname) || window.location.hostname.includes('id-preview--') ? 'https://store37.lovable.app' : window.location.origin)), { margin: 1, width: 280, errorCorrectionLevel: 'M' }))
        .then((v) => { if (active) setUrl(v); });
    }
    if (barcode) {
      import('jsbarcode').then((m) => {
        if (ref.current) {
          m.default(ref.current, product.barcode, {
            format: 'CODE128',
            displayValue: false,
            margin: 0,
            height: 44,
            width: 2,
          });
        }
      });
    }
    return () => { active = false; };
  }, [product.qr_id, product.barcode, qr, barcode]);

  const mode = qr && barcode ? 'both' : 'single';
  return (
    <div className={`label-codes ${mode}`}>
      {qr && (
        <div className="label-qr-box">
          {url ? <img className="label-qr" src={url} alt="Mahsulot QR kodi" /> : <div className="label-qr" />}
        </div>
      )}
      {barcode && (
        <div className="label-barcode-box">
          <svg className="label-barcode" ref={ref} role="img" aria-label="Mahsulot shtrix kodi" />
          {barcodeText && <span className="label-barcode-text">{product.barcode}</span>}
        </div>
      )}
    </div>
  );
}

type Side = 'front' | 'back' | 'single';

function Label({ product, storeName, size, qr, barcode, barcodeText, image, side = 'single' }: { product: Product; storeName: string; size: string; qr: boolean; barcode: boolean; barcodeText: boolean; image: boolean; side?: Side }) {
  const showCodes = side !== 'front';
  const showInfo = side !== 'back';
  return (
    <div className={`label-preview size-${size} label-${side}`}>
      {showInfo && (
        <>
          <div className="label-top">
            <span className="label-brand">{storeName}</span>
            <span className="label-sku">{product.sku}</span>
          </div>
          <div className="label-main">
            {image && <ProductThumb path={product.image_path} />}
            <div className="label-info">
              <h3 className="label-name">{product.name}</h3>
              <div className="label-price-row">
                <span className="label-price">{money(product.selling_price)}</span>
                <span className="label-unit">so‘m / {product.unit.toLowerCase()}</span>
              </div>
            </div>
          </div>
        </>
      )}
      {showCodes && <Codes product={product} qr={qr} barcode={barcode} barcodeText={barcodeText} />}
      {!showInfo && !showCodes && <Codes product={product} qr={qr} barcode={barcode} barcodeText={barcodeText} />}
    </div>
  );
}

const LABEL_SIZES = ['40x30', '50x30', '58x40', '60x40'];
const sizeDims = (size: string) => {
  const [w, h] = size.split('x').map(Number);
  return { w: w || 50, h: h || 30 };
};

type PrintMode = 'sheet' | 'a4' | 'duplex' | 'single-sticker';

function pageCssFor(mode: PrintMode, size: string, cols: number): string {
  const { w, h } = sizeDims(size);
  if (mode === 'single-sticker') {
    return `@page { size: ${w}mm ${h}mm; margin: 0; } .label-sheet{gap:0} .label-sheet .label-preview{page-break-after:avoid}`;
  }
  if (mode === 'a4') {
    return `@page { size: A4 portrait; margin: 8mm; } .label-sheet{width:${cols * w + (cols - 1) * 2}mm}`;
  }
  return '';
}

export function LabelDialog({ products, settings, onClose }: { products: Product[]; settings: Settings; onClose: () => void }) {
  const [size, setSize] = useState(settings.label_size);
  const [copies, setCopies] = useState(1);
  const [qr, setQr] = useState(true);
  const [barcode, setBarcode] = useState(true);
  const [barcodeText, setBarcodeText] = useState(true);
  const [image, setImage] = useState(false);
  const [mode, setMode] = useState<PrintMode>('sheet');
  const [cols, setCols] = useState(3);
  const [backSwap, setBackSwap] = useState(false); // true: old=kodlar, orqa=ma'lumot
  const [printing, setPrinting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const first = products[0];
  const stage = useRef<HTMLDivElement>(null);
  const { w: labelW, h: labelH } = sizeDims(size);
  const totalLabels = products.length * copies;
  const a4Cols = Math.max(1, Math.floor(194 / (labelW + 2)));
  const shownCols = Math.min(cols, a4Cols);
  const perPage = shownCols * Math.max(1, Math.floor(281 / (labelH + 2)));

  useEffect(() => {
    if (!printing) return;
    let alive = true;
    const t = setTimeout(() => {
      if (stage.current) void printStaged(stage.current, pageCssFor(mode, size, shownCols)).finally(() => { if (alive) setPrinting(false); });
    }, 50);
    return () => { alive = false; clearTimeout(t); };
  }, [printing, mode, size, shownCols]);

  const expanded = products.flatMap((p) => Array.from({ length: copies }, () => p));
  const frontSide: Side = backSwap ? 'back' : 'front';
  const backSide: Side = backSwap ? 'front' : 'back';

  function renderSheet() {
    if (mode === 'duplex') {
      return (
        <>
          <div className="label-sheet">
            {expanded.map((p, i) => <Label key={`f-${p.id}-${i}`} product={p} storeName={settings.name} size={size} qr={qr} barcode={barcode} barcodeText={barcodeText} image={image} side={frontSide} />)}
          </div>
          <div className="label-sheet">
            {expanded.map((p, i) => <Label key={`b-${p.id}-${i}`} product={p} storeName={settings.name} size={size} qr={qr} barcode={barcode} barcodeText={barcodeText} image={image} side={backSide} />)}
          </div>
        </>
      );
    }
    return (
      <div className="label-sheet">
        {expanded.map((p, i) => <Label key={`${p.id}-${i}`} product={p} storeName={settings.name} size={size} qr={qr} barcode={barcode} barcodeText={barcodeText} image={image} />)}
      </div>
    );
  }

  const pages = [expanded.slice(0, perPage), ...Array.from({ length: Math.max(0, Math.ceil(expanded.length / perPage) - 1) }, (_, i) => expanded.slice(perPage * (i + 1), perPage * (i + 2)))];

  return (
    <Modal title="Mahsulot yorlig‘i" open onClose={onClose} wide>
      <div className="form-grid">
        <label>Chop etish rejimi
          <select value={mode} onChange={(e) => setMode(e.target.value as PrintMode)}>
            <option value="sheet">Oddiy (ketma-ket)</option>
            <option value="a4">A4 varaq (ustunlar bilan)</option>
            <option value="duplex">Ikki tomonlama (old/orqa)</option>
            <option value="single-sticker">Bitta stiker (kichkina qog‘oz)</option>
          </select>
        </label>
        <label>Yorliq o‘lchami
          <select value={size} onChange={(e) => setSize(e.target.value)}>
            {LABEL_SIZES.map((s) => (
              <option key={s} value={s}>{s.replace('x', ' × ')} mm</option>
            ))}
          </select>
        </label>
        <label>Nusxalar soni
          <input type="number" min={1} max={100} value={copies} onChange={(e) => setCopies(Math.min(100, Math.max(1, Number(e.target.value))))} />
        </label>
        {mode === 'a4' && (
          <label>Ustunlar soni (A4: {a4Cols} tagacha)
            <select value={shownCols} onChange={(e) => setCols(Number(e.target.value))}>
              {Array.from({ length: a4Cols }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1} ustun</option>)}
            </select>
          </label>
        )}
        {mode === 'duplex' && (
          <label className="checkbox-label full">
            <input type="checkbox" checked={backSwap} onChange={(e) => setBackSwap(e.target.checked)} />
            Orqa tomonni almashtirish (old tomonda kodlar, orqa tomonda ma'lumot)
          </label>
        )}
        <div className="label-toggles full">
          <label className="checkbox-label"><input type="checkbox" checked={qr} onChange={(e) => setQr(e.target.checked)} />QR kod</label>
          <label className="checkbox-label"><input type="checkbox" checked={barcode} onChange={(e) => setBarcode(e.target.checked)} />Shtrix kod</label>
          <label className="checkbox-label"><input type="checkbox" checked={barcodeText} onChange={(e) => setBarcodeText(e.target.checked)} />Shtrix texti</label>
          <label className="checkbox-label"><input type="checkbox" checked={image} onChange={(e) => setImage(e.target.checked)} />Mahsulot rasmi</label>
          <label className="checkbox-label"><input type="checkbox" checked={showPreview} onChange={(e) => setShowPreview(e.target.checked)} />To‘liq preview</label>
        </div>
      </div>

      {first && !showPreview && (
        <div className="label-stage">
          <div className="label-stage-meta">
            <span>{size.replace('x', ' × ')} mm · {mode === 'single-sticker' ? 'Bitta stiker' : mode === 'a4' ? `A4 · ${shownCols} ustun` : mode === 'duplex' ? 'Old/orqa' : 'Termo yorliq'}</span>
            <span>1 : 1 ko‘rinish</span>
          </div>
          <Label product={first} storeName={settings.name} size={size} qr={qr} barcode={barcode} barcodeText={barcodeText} image={image} side={mode === 'duplex' ? frontSide : 'single'} />
        </div>
      )}

      {first && showPreview && (
        <div className="label-stage">
          <div className="label-stage-meta">
            <span>{mode === 'single-sticker' ? 'Bitta stiker' : mode === 'a4' ? `A4 · ${shownCols} ustun · ${perPage} ta/bet` : mode === 'duplex' ? 'Old/orqa (2 varaq)' : 'Ketma-ket'}</span>
            <span>{expanded.length} ta yorliq</span>
          </div>
          {mode === 'a4' ? (
            <div className="a4-preview">
              {pages.map((page, pi) => (
                <div key={pi} className="a4-page" style={{ ['--cols' as string]: shownCols }}>
                  {page.map((p, i) => <Label key={`${p.id}-${i}`} product={p} storeName={settings.name} size={size} qr={qr} barcode={barcode} barcodeText={barcodeText} image={image} />)}
                  {pi < pages.length - 1 && <div className="a4-page-break" />}
                </div>
              ))}
            </div>
          ) : mode === 'duplex' ? (
            <div className="label-stage">
              <div className="label-stage-meta"><span>Old tomon</span></div>
              <Label product={first} storeName={settings.name} size={size} qr={qr} barcode={barcode} barcodeText={barcodeText} image={image} side={frontSide} />
              <div className="label-stage-meta"><span>Orqa tomon</span></div>
              <Label product={first} storeName={settings.name} size={size} qr={qr} barcode={barcode} barcodeText={barcodeText} image={image} side={backSide} />
            </div>
          ) : mode === 'single-sticker' ? (
            <div className="label-stage">
              <div className="label-stage-meta"><span>Har bir stiker alohida qog‘ozda</span></div>
              <div className="label-sheet">
                {expanded.slice(0, 6).map((p, i) => <Label key={i} product={p} storeName={settings.name} size={size} qr={qr} barcode={barcode} barcodeText={barcodeText} image={image} />)}
              </div>
              {expanded.length > 6 && <p className="form-note">…va yana {expanded.length - 6} ta</p>}
            </div>
          ) : (
            <div className="label-sheet">
              {expanded.slice(0, 12).map((p, i) => <Label key={i} product={p} storeName={settings.name} size={size} qr={qr} barcode={barcode} barcodeText={barcodeText} image={image} />)}
            </div>
          )}
        </div>
      )}

      <div className="form-actions">
        <Button variant="outline" onClick={onClose}>Yopish</Button>
        <Button onClick={() => setPrinting(true)} disabled={printing || (!qr && !barcode)}>
          <Printer />{mode === 'duplex' ? `${expanded.length} ta (old+orqa)` : `${totalLabels} ta yorliqni chop etish`}
        </Button>
      </div>
      {printing && createPortal(
        <div className={`print-region print-staging mode-${mode}`} ref={stage}>
          {renderSheet()}
        </div>,
        document.body
      )}
    </Modal>
  );
}
export function ReceiptContent({ sale, settings }: { sale: Sale; settings: Settings }) {
  const payType = sale.discount > 0 && sale.total === 0 ? 'Chegirma' : sale.debt > 0 && sale.cash === 0 && sale.card === 0 ? 'Qarz' : sale.card > 0 && sale.cash > 0 ? 'Aralash' : sale.card > 0 ? 'Karta' : 'Naqd';
  return (
    <div className="receipt-preview">
      <div className="receipt-brand">
        <div className="receipt-logo">{settings.name.slice(0, 1).toUpperCase() || 'S'}</div>
        <h3>{settings.name}</h3>
        <p>{settings.address}</p>
        <p>{settings.phone}</p>
      </div>

      <div className="receipt-divider" />

      <div className="receipt-meta">
        <span>Chek <strong>{sale.receipt}</strong></span>
        <span>{dateTimeFull(sale.created_at)}</span>
      </div>
      {sale.customer && <div className="receipt-meta"><span>Mijoz</span><strong>{sale.customer}</strong></div>}
      <div className="receipt-meta"><span>To‘lov turi</span><strong>{payType}</strong></div>
      <div className="receipt-meta"><span>Qatorlar</span><strong>{sale.items.length} ta</strong></div>
      {sale.status === 'refunded' && <div className="receipt-meta"><span>Holat</span><strong>Qaytarilgan</strong></div>}

      <div className="receipt-divider" />

      <table className="receipt-items">
        <thead><tr><th>Mahsulot</th><th className="numeric">Summa</th></tr></thead>
        <tbody>{sale.items.map((i, n) => (
          <tr key={n}>
            <td><strong>{i.name}</strong><br /><span className="receipt-detail">{quantity(i.quantity)} {i.unit.toLowerCase()} × {money(i.price)}</span></td>
            <td className="numeric"><strong>{money(i.quantity * i.price)}</strong></td>
          </tr>
        ))}</tbody>
      </table>

      <div className="receipt-divider" />

      {sale.discount > 0 && <div className="receipt-payment"><span>Chegirma</span><span>-{money(sale.discount)} so‘m</span></div>}
      <div className="receipt-payment"><span>Naqd</span><span>{money(sale.cash)} so‘m</span></div>
      <div className="receipt-payment"><span>Karta</span><span>{money(sale.card)} so‘m</span></div>
      <div className="receipt-payment"><span>Qarz</span><span>{money(sale.debt)} so‘m</span></div>

      <div className="receipt-total">
        <span>JAMI</span>
        <strong>{money(sale.total)} <small>so‘m</small></strong>
      </div>

      <div className="receipt-divider" />
      <div className="receipt-thanks">
        <strong>Xaridingiz uchun rahmat!</strong>
        <p>Yana tashrif buyuring</p>
      </div>
    </div>
  );
}

/** Chekni oddiy matn (.txt) sifatida yuklab olish — terminal/arxiv uchun. */
export function downloadReceipt(sale: Sale, settings: Settings) {
  const lines = [
    settings.name, settings.address, settings.phone, '',
    `Chek: ${sale.receipt}`, `Sana: ${sale.created_at}`, '',
    ...sale.items.map((i) => `${i.name} — ${i.quantity} ${i.unit} x ${money(i.price)} = ${money(i.quantity * i.price)}`),
    '',
    `JAMI: ${money(sale.total)} so'm`,
    `Naqd: ${money(sale.cash)}`,
    `Karta: ${money(sale.card)}`,
    `Qarz: ${money(sale.debt)}`,
    sale.discount > 0 ? `Chegirma: ${money(sale.discount)}` : '',
    '',
    'Xaridingiz uchun rahmat!',
  ].filter(Boolean);
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `chek-${sale.receipt}.txt`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ReceiptDialog({ sale, settings, onClose, autoPrint = false }: { sale: Sale; settings: Settings; onClose: () => void; autoPrint?: boolean }) {
  const [printing, setPrinting] = useState(autoPrint);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!printing) return; const t = setTimeout(() => { if (stage.current) void printStaged(stage.current).finally(() => setPrinting(false)); }, 50); return () => clearTimeout(t); }, [printing]);
  return <Modal title="Sotuv cheki" open onClose={onClose}><ReceiptContent sale={sale} settings={settings}/><div className="form-actions"><Button variant="outline" onClick={onClose}>Yopish</Button><Button variant="outline" onClick={() => downloadReceipt(sale, settings)}><Download/>Yuklab olish</Button><Button onClick={() => setPrinting(true)} disabled={printing}><Printer/>Chekni chop etish</Button></div>{printing&&createPortal(<div className="print-region print-staging" ref={stage}><ReceiptContent sale={sale} settings={settings}/></div>,document.body)}</Modal>;
}
