import { useI18n } from "../lib/i18n";

export default function LanguageToggle() {
  const { lang, setLang } = useI18n();
  const btn = (code, label) => (
    <button
      key={code}
      onClick={() => setLang(code)}
      className={`px-2 py-1 text-xs font-bold rounded-md transition ${
        lang === code
          ? "bg-white text-bravo-dark shadow"
          : "text-white/70 hover:text-white hover:bg-white/10"
      }`}
    >
      {label}
    </button>
  );
  return (
    <div className="flex items-center gap-0.5 bg-white/10 backdrop-blur-sm rounded-lg p-0.5 border border-white/10">
      {btn("az", "AZ")}
      {btn("en", "EN")}
    </div>
  );
}
