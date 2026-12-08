import ResoltMonitorScan from "./ResoltMonitorScan";

import { useEffect, useState } from "react";
import { API_BASE } from "../../api";
import "./MonitorsPage.css";

type MonitorsPageProps = {
  page: string;
};

type MonitorStatistics = {
  monitorId: number;
  target: string;
  status: string;
  interval_minutes: number | string;
  totalChecks: number;
  availability: number | null;
  averageResponseTime: number | null;
  lastResponseTime: number | null;
  lastCheckedAt: string | null;
  lastHttpStatus: number | null;
};

const TEST_USER_ID = 503362430; //временный тг айди  для тестов

function MonitorsPage({ page }: MonitorsPageProps) {
  const [URL, setURL] = useState("");
  const [min, setMin] = useState(0.1);
  const [minCrtSh, setMinCrtSh] = useState(60);

  const [includeSubdomains, setIncludeSubdomains] = useState<boolean>(false);

  ///TG///
  const [TgSendMonitorNotifications, TgSetSendMonitorNotifications] =
    useState(false);
  const [TgSendEventNotifications, TgSetSendEventNotifications] =
    useState(false);
  //////////////////////////////////////////////
  ///MAX///
  const [MaxSendMonitorNotifications, MaxSetSendMonitorNotifications] =
    useState(false);
  const [MaxSendEventNotifications, MaxSetSendEventNotifications] =
    useState(false);
  //////////////////////////////////////////////
  const [responseTimeState, SetResponseTimeState] =
      useState(false);
  const [responseTime, SetResponseTime] =
      useState(0);
///
  const [bodySizeState, SetBodySizeState] =
      useState(false);
  const [BodySize, SetBodySize] =
      useState(0);
  ///
  const [portsState, SetPortsState] =
      useState(false);
  ///
  const [serverStatusState, SetServerStatusState] =
      useState(false);
  ///
  const [DnsInfoState, SetDnsInfoState] =
      useState(false);








  ////////////////////////////////////////////////


  type ResultMyMonitor = {
    id: number;
    target: string;
    interval_minutes: number;
    status: string;
    telegram_user_id: number;
    send_monitor_notificationsTG: boolean;
    send_event_notificationsTG: boolean;
    send_monitor_notificationsMAX: boolean;
    send_event_notificationsMAX: boolean;
  };

  const [resultMyMonitors, setResultMyMonitors] = useState<ResultMyMonitor[]>(
    [],
  );

  const [monitorStatistics, setMonitorStatistics] =
      useState<MonitorStatistics[]>([]);

  const [selectedMonitorId, setSelectedMonitorId] = useState<number | null>(
    null,
  );


  function insertMonitorURL(min: number) {
    console.log("Добавление монитора:", URL, min);
    console.log(
      "параметры уведомлений TG и MAX:",
      "TgSendMonitorNotifications",
      TgSendMonitorNotifications,
      "TgSendEventNotifications",
      TgSendEventNotifications,
      "MaxSendMonitorNotifications",
      MaxSendMonitorNotifications,
      "MaxSendEventNotifications",
      MaxSendEventNotifications,
      "min",
      min,
      "minCrtSh",
      minCrtSh,
      "includeSubdomains",
      includeSubdomains,
    );
    fetch(`${API_BASE}/api/addMonitor`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        target: URL,
        interval_minutes: min,
        minCrtSh: minCrtSh,

        telegram_user_id: TEST_USER_ID, // переименовать стрку в бд
        platform: "web",
        send_monitor_notificationsTG: TgSendMonitorNotifications,
        send_event_notificationsTG: TgSendEventNotifications,

        send_monitor_notificationsMAX: MaxSendMonitorNotifications,
        send_event_notificationsMAX: MaxSendEventNotifications,

        includeSubdomains: includeSubdomains,

        // Параметры отслеживания событий
        responseTimeState: responseTimeState,
        responseTime: responseTime,

        bodySizeState: bodySizeState,
        bodySize: BodySize,

        portsState: portsState,
        serverStatusState: serverStatusState,
        dnsInfoState: DnsInfoState,
      }),
    });
    console.log("Добавление монитора завершено:", URL, min);
    ShowMonitorsALL();
  }

  async function stopMonitorID(monitorId: number) {
    console.log("Оставнока  монитора:", URL);

    //await fetch(`${API_BASE}/api/stopMonitor/${monitorId}`);  LEGACY code

    await fetch(`${API_BASE}/api/stopMonitor/${monitorId}`, {
      method: "PATCH",
    });

    console.log("Остановка монитора завершена:", monitorId);
    ShowMonitorsALL();
  }
  async function StartMonitorID(monitorId: number) {
    console.log("Запуск  монитора:", URL);

    // await fetch(`${API_BASE}/api/startMonitor/${monitorId}`);  LEGACY code

    await fetch(`${API_BASE}/api/startMonitor/${monitorId}`, {
      method: "PATCH",
    });
    console.log("Запуск монитора завершен:", monitorId);
    ShowMonitorsALL();
  }
  async function deleteMonitorID(monitorId: number) {
    console.log("Удаление  монитора:", URL);

    // await fetch(`${API_BASE}/api/deleteMonitor/${monitorId}`);  LEGACY code

    await fetch(`${API_BASE}/api/deleteMonitor/${monitorId}`, {
      method: "DELETE",
    });

    console.log("Удаление монитора завершено:", monitorId);
    ShowMonitorsALL();
  }

  useEffect(() => {
    ShowMonitorsALL();
  }, []);


  async function ShowMonitorsALL() {
    try {
      // Получаем список мониторов пользователя
      const response = await fetch(
          `${API_BASE}/api/monitorsUser/${TEST_USER_ID}`,
      );

      if (!response.ok) {
        throw new Error("Ошибка получения списка мониторов");
      }

      const data: ResultMyMonitor[] = await response.json();

      setResultMyMonitors(data);

      // Получаем статистику каждого монитора
      const statistics = await Promise.all(
          data.map(async (monitor) => {
            try {
              const response = await fetch(
                  `${API_BASE}/api/monitorStatistics/${monitor.id}`,
              );

              if (!response.ok) {
                throw new Error(
                    `Ошибка статистики монитора ${monitor.id}`,
                );
              }

              return await response.json() as MonitorStatistics;

            } catch (error) {
              console.error(
                  `Ошибка загрузки статистики ${monitor.id}:`,
                  error,
              );

              return {
                monitorId: monitor.id,
                target: monitor.target,
                status: monitor.status,
                interval_minutes: monitor.interval_minutes,
                totalChecks: 0,
                availability: null,
                averageResponseTime: null,
                lastResponseTime: null,
                lastCheckedAt: null,
                lastHttpStatus: null,
              };
            }
          }),
      );

      setMonitorStatistics(statistics);

    } catch (error) {
      console.error("ShowMonitorsALL:", error);
    }
  }



  return (
      <div className="monitors-page">
        <h1>{page}</h1>

        <div>
          Активные мониторы на ID {TEST_USER_ID} (тестовая версия)
        </div>

        <div className="monitor-form">
          {page}

          <div>Введите URL для мониторинга</div>
          <input
              type="text"
              value={URL}
              onChange={(event) => setURL(event.target.value)}
          />

          <div>Введите интервал в минутах</div>
          <input
              type="number"
              value={min}
              onChange={(event) => setMin(Number(event.target.value))}
          />

          <label>
            <input
                type="checkbox"
                id="myCheck"
                checked={includeSubdomains}
                onChange={(event) =>
                    setIncludeSubdomains(event.target.checked)
                }
            />
            Включить поиск поддоменов (Поддомены ищутся по архивам
            ранее выданных TLS-сертификатов. Для поиска используется
            CT Logs. Также можно использовать crt.sh.)
          </label>

          {includeSubdomains && (
              <div>
                <div>
                  Интервал для API crt.sh (ограничение API — 5 запросов в минуту)
                </div>
                <input
                    type="number"
                    value={minCrtSh}
                    onChange={(event) =>
                        setMinCrtSh(Number(event.target.value))
                    }
                />
              </div>
          )}

          <div>
            <div>Уведомления в Telegram</div>

            <label>
              <input
                  type="checkbox"
                  checked={TgSendMonitorNotifications}
                  onChange={(event) =>
                      TgSetSendMonitorNotifications(event.target.checked)
                  }
              />
              Результаты проверок
            </label>

            <div>Получать уведомление после каждой проверки</div>

            <label>
              <input
                  type="checkbox"
                  checked={TgSendEventNotifications}
                  onChange={(event) =>
                      TgSetSendEventNotifications(event.target.checked)
                  }
              />
              События
            </label>

            <div>Параметры событий</div>

            <div>
              <label>
                Максимальная задержка (мс)
                <input
                    type="checkbox"
                    checked={responseTimeState}
                    onChange={(event) =>
                        SetResponseTimeState(event.target.checked)
                    }
                />
                <input
                    type="number"
                    value={responseTime}
                    onChange={(event) =>
                        SetResponseTime(Number(event.target.value))
                    }
                />
              </label>
            </div>

            <div>
              <label>
                Изменение размера тела BodySize между последними сканированиями
                <input
                    type="checkbox"
                    checked={bodySizeState}
                    onChange={(event) =>
                        SetBodySizeState(event.target.checked)
                    }
                />
                <input
                    type="number"
                    value={BodySize}
                    onChange={(event) =>
                        SetBodySize(Number(event.target.value))
                    }
                />
              </label>
            </div>

            <div>
              <label>
                Изменение открытых портов
                <input
                    type="checkbox"
                    checked={portsState}
                    onChange={(event) =>
                        SetPortsState(event.target.checked)
                    }
                />
              </label>
            </div>

            <div>
              <label>
                Изменение статуса сервера
                <input
                    type="checkbox"
                    checked={serverStatusState}
                    onChange={(event) =>
                        SetServerStatusState(event.target.checked)
                    }
                />
              </label>
            </div>

            <div>
              <label>
                Изменение DNS IPv4
                <input
                    type="checkbox"
                    checked={DnsInfoState}
                    onChange={(event) =>
                        SetDnsInfoState(event.target.checked)
                    }
                />
              </label>
            </div>
          </div>

          <button onClick={() => insertMonitorURL(min)}>
            Мониторить
          </button>
        </div>

        <h2>Мои мониторы</h2>

        {resultMyMonitors.map((monitor) => {
          const statistics = monitorStatistics.find(
              (item) => item.monitorId === monitor.id,
          );

          return (
              <div className="monitor-card" key={monitor.id}>
                {/* Основная информация */}

                <h3>
                  #{monitor.id} — {monitor.target}
                </h3>

                <div>
                  Статус:{" "}
                  {monitor.status === "active"
                      ? "🟢 Активен"
                      : "🔴 Остановлен"}
                </div>

                <div>
                  Интервал проверки: {monitor.interval_minutes} мин
                </div>

                {/* Статистика мониторинга */}

                <summary>Статистика мониторинга</summary>

                <table>
                  <thead>
                  <tr>
                    <th>Показатель</th>
                    <th>Значение</th>
                  </tr>
                  </thead>

                  <tbody>
                  <tr>
                    <td>ID монитора</td>
                    <td>{statistics?.monitorId ?? monitor.id}</td>
                  </tr>

                  <tr>
                    <td>Проверяемый адрес</td>
                    <td>{statistics?.target ?? monitor.target}</td>
                  </tr>

                  <tr>
                    <td>Статус мониторинга</td>
                    <td>
                      {statistics?.status === "active"
                          ? "🟢 Активен"
                          : statistics?.status === "stopped"
                              ? "🔴 Остановлен"
                              : "Загрузка..."}
                    </td>
                  </tr>

                  <tr>
                    <td>Интервал проверки</td>
                    <td>
                      {statistics
                          ? `${statistics.interval_minutes} мин`
                          : "Загрузка..."}
                    </td>
                  </tr>

                  <tr>
                    <td>Всего проверок</td>
                    <td>
                      {statistics?.totalChecks ?? "Загрузка..."}
                    </td>
                  </tr>

                  <tr>
                    <td>Доступность</td>
                    <td>
                      {statistics?.availability != null
                          ? `${statistics.availability.toFixed(2)}%`
                          : "Нет данных"}
                    </td>
                  </tr>

                  <tr>
                    <td>Среднее время ответа</td>
                    <td>
                      {statistics?.averageResponseTime != null
                          ? `${statistics.averageResponseTime} мс`
                          : "Нет данных"}
                    </td>
                  </tr>

                  <tr>
                    <td>Последнее время ответа</td>
                    <td>
                      {statistics?.lastResponseTime != null
                          ? `${statistics.lastResponseTime} мс`
                          : "Нет данных"}
                    </td>
                  </tr>

                  <tr>
                    <td>Последний HTTP-статус</td>
                    <td>
                      {statistics?.lastHttpStatus ?? "Нет данных"}
                    </td>
                  </tr>

                  <tr>
                    <td>Последняя проверка</td>
                    <td>
                      {statistics?.lastCheckedAt
                          ? new Date(
                              statistics.lastCheckedAt,
                          ).toLocaleString("ru-RU")
                          : "Нет проверок"}
                    </td>
                  </tr>
                  </tbody>
                </table>

                {/* Настройки уведомлений */}

                <summary>Настройки уведомлений</summary>

                <table>
                  <thead>
                  <tr>
                    <th>Платформа</th>
                    <th>Результаты проверок</th>
                    <th>События</th>
                  </tr>
                  </thead>

                  <tbody>
                  <tr>
                    <td>Telegram</td>
                    <td>
                      {monitor.send_monitor_notificationsTG
                          ? "Включены"
                          : "Выключены"}
                    </td>
                    <td>
                      {monitor.send_event_notificationsTG
                          ? "Включены"
                          : "Выключены"}
                    </td>
                  </tr>

                  <tr>
                    <td>MAX</td>
                    <td>
                      {monitor.send_monitor_notificationsMAX
                          ? "Включены"
                          : "Выключены"}
                    </td>
                    <td>
                      {monitor.send_event_notificationsMAX
                          ? "Включены"
                          : "Выключены"}
                    </td>
                  </tr>
                  </tbody>
                </table>

                {/* Управление монитором */}

                <p>
                  <button
                      onClick={() => setSelectedMonitorId(monitor.id)}
                  >
                    Отобразить данные
                  </button>{" "}

                  {monitor.status === "active" ? (
                      <button onClick={() => stopMonitorID(monitor.id)}>
                        Остановить
                      </button>
                  ) : (
                      <button onClick={() => StartMonitorID(monitor.id)}>
                        Запустить
                      </button>
                  )}{" "}

                  <button onClick={() => deleteMonitorID(monitor.id)}>
                    Удалить
                  </button>
                </p>
              </div>
          );
        })}

        <ResoltMonitorScan
            page={page}
            monitorId={selectedMonitorId}
        />
      </div>
  );
}

export default MonitorsPage;
