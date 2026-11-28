import "@fontsource-variable/manrope";
import "./style.css";
export const metadata = {
  title: "Отклик · Changellenge",
  description: "Материалы хакатона для интервью",
};
export default function Layout({ children }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
