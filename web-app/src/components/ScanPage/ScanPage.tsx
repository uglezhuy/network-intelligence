import { useState } from "react";
import ResoltScan from "./ResoltScan";
import { API_BASE } from "../../api";
import "./ScanPage.css";
type ScanPageProps = {
  page: string;
};

const TEST_USER_ID = 503362430;
const TEST_PLATFORM = "telegram";

function ScanPage({ page }: ScanPageProps) {
  const [URL, setURL] = useState("");
  const [resultScan, setResultScan] = useState<any>(null);

  const [subdomains, setSubdomains] = useState<string[]>([]);
  const [details, setDetails] = useState<any[]>([]);

  const [includeSubdomains, setIncludeSubdomains] = useState<boolean>(false);

  async function scan() {
    console.log("Сканирование URL:", URL);

    const response = await fetch(
      `${API_BASE}/api/scan/${URL}/${TEST_USER_ID}/${TEST_PLATFORM}?includeSubdomains=${includeSubdomains}`,
    );

    const data = await response.json();

    console.log("Результат сканирования:", data);

    setResultScan(data.scan);
    if (includeSubdomains === true) {
      console.log("Сканирование поддоменов");

      setSubdomains(data.subdomains.discovered);
      setDetails(data.subdomains.details);
    } else {
      console.log("Сканирование поддоменов отключено");

      setSubdomains([]);
      setDetails([]);
    }
  }
  console.log("Результат чекбокса", includeSubdomains);
  return (
      <div className="scan-page">
        <h1>{page}</h1>

        <section className="scan-form">
          <h2>Параметры сканирования</h2>

          <p>Введите URL для сканирования</p>

          <input
              className="scan-input"
              type="text"
              value={URL}
              onChange={(event) => setURL(event.target.value)}
              placeholder="example.com"
          />

          <label className="scan-checkbox">
            <input
                type="checkbox"
                checked={includeSubdomains}
                onChange={(e) => setIncludeSubdomains(e.target.checked)}
            />
            Искать поддомены (сканирование займёт больше времени)
          </label>

          <p>
            Поддомены ищутся по архивам ранее выданных тлс.
            Для поиска используется сервис CT Logs. Также можно использовать
            crt.sh  он может находить больше поддоменов, но работает менее стабильно
          </p>

          <button className="scan-button" onClick={scan}>
            Сканировать
          </button>
        </section>

        <h2 className="scan-result-title">Результат сканирования</h2>

        <ResoltScan
            resultScan={resultScan}
            subdomains={subdomains}
            details={details}
        />
      </div>
  );}

export default ScanPage;
