# WebView JS bridge methods are called from JavaScript.
-keepclassmembers class uz.store.control.MainActivity$Bridge {
    @android.webkit.JavascriptInterface <methods>;
}
