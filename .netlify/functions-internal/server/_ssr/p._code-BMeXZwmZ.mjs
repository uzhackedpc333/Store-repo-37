import { Xt as notFound } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./createServerFn-yTfeHp1H.mjs";
import { a as useLanguage, i as toCyrillic, n as createSsrRpc } from "./createSsrRpc-DsQpGYMn.mjs";
import { c as string, o as object } from "../_libs/zod.mjs";
import { n as queryOptions } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/p._code-BMeXZwmZ.js
var getPassport = createServerFn({ method: "GET" }).inputValidator((input) => object({ code: string().min(1).max(120) }).parse(input)).handler(createSsrRpc("6224662dfac1eaf1f9786f7e15c796655daa96e3c6f51608002346ffa2c1e421"));
var words = {
	"Mahsulot pasporti": ["Паспорт товара", "Product passport"],
	"Do‘konda mavjud": ["В наличии", "In stock"],
	"Hozircha qolmagan": ["Нет в наличии", "Out of stock"],
	"Qoldiq": ["Остаток", "Remaining stock"],
	"Sotuv narxi": ["Цена продажи", "Sale price"],
	"Ma’lumotlarni yangilash": ["Обновить данные", "Refresh details"],
	"Tavsif": ["Описание", "Description"],
	"Kategoriya": ["Категория", "Category"],
	"Brend": ["Бренд", "Brand"],
	"Til": ["Язык", "Language"],
	"Mahsulot topilmadi": ["Товар не найден", "Product not found"],
	"Mahsulot olib tashlangan yoki QR havola noto‘g‘ri.": ["Товар удалён или QR-ссылка неверна.", "The product was removed or the QR link is invalid."],
	"Ma’lumotlarni yuklab bo‘lmadi": ["Не удалось загрузить данные", "Unable to load details"],
	"Qayta urinish": ["Повторить", "Try again"],
	"Dona": ["шт.", "pcs"],
	"Gram": ["г", "g"],
	"Kg": ["кг", "kg"],
	"Litr": ["л", "L"],
	"Metr": ["м", "m"],
	"Pachka": ["уп.", "pack"],
	"Quti": ["коробка", "box"],
	"Qop": ["мешок", "bag"]
};
function usePassportT() {
	const lang = useLanguage();
	return (text) => lang === "uz-cyrl" ? toCyrillic(text) : lang === "ru" ? words[text]?.[0] ?? text : lang === "en" ? words[text]?.[1] ?? text : text;
}
var passportQuery = (code) => queryOptions({
	queryKey: ["passport", code],
	queryFn: async () => {
		const data = await getPassport({ data: { code } });
		if (!data) throw notFound();
		return data;
	},
	staleTime: 0,
	retry: false
});
//#endregion
export { usePassportT as n, passportQuery as t };
