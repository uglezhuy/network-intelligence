import { useEffect, useState } from "react";
import { API_BASE } from "../../../api";

type LastEventsMonitorsProps = {
  monitorsUser: any[];
  events: any[];
};

function LastEventsMonitors({ monitorsUser }: LastEventsMonitorsProps) {
  const [selectedMonitor, setSelectedMonitor] = useState<any | null>(null);
  const [resultMonitor, setResultMonitor] = useState<any[]>([]);

  useEffect(() => {
    if (selectedMonitor === null) {
      setResultMonitor([]);
      return;
    }

    async function getMonitorResult() {
      const response = await fetch(
        `${API_BASE}/api/eaventsResolts/${selectedMonitor.id}`,
      );

      const data = await response.json();

      setResultMonitor(data);
    }

    getMonitorResult();
  }, [selectedMonitor]);

  return (
      <div className="monitor-status">
        <h2>Последние события</h2>
        <p>Изменения и уведомления отслеживаемых ресурсов</p>

        <div className="events-filters">
          <button
              className={selectedMonitor === null ? "filter-active" : ""}
              onClick={() => setSelectedMonitor(null)}
          >
            Все мониторы
          </button>

          {monitorsUser.map((monitor) => (
              <button
                  key={monitor.id}
                  className={selectedMonitor?.id === monitor.id ? "filter-active" : ""}
                  onClick={() => setSelectedMonitor(monitor)}
              >
                {monitor.target}
              </button>
          ))}
        </div>

        {selectedMonitor === null ? (
            <div>
              <h3>Все события мониторов</h3>
              <p>Выберите конкретный монитор для просмотра его изменений.</p>
            </div>
        ) : (
            <div>
              <h3>{selectedMonitor.target}</h3>

              <p>
                Статус: {selectedMonitor.status}
                <br />
                Интервал: {selectedMonitor.interval_minutes} минут
              </p>

              {resultMonitor.map((result) => (
                  <div className="event-item" key={result.id}>
                    <strong>{result.parameter}</strong>

                    <p>{new Date(result.created_at).toLocaleString("ru-RU")}</p>

                    <p>
                      {result.old_value} → {result.new_value}
                    </p>
                  </div>
              ))}

              {resultMonitor.length === 0 && (
                  <p>Событий пока нет.</p>
              )}
            </div>
        )}
      </div>
  );}

export default LastEventsMonitors;
