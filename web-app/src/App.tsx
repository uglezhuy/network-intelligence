import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/mainPage/Dashboard";
import ScanPage from "./components/ScanPage/ScanPage";
import MonitorsPage from "./components/MonitorPages/MonitorsPage";
import EaventsPage from "./components/EaventsPage/EaventsPage";
import SettingPage from "./components/SettingPage/SettingPage";
import ChatCommunityPage from "./components/ChatCommunityPage/ChatCommunityPage";

import "./App.css";

function App() {
    const [page, setPage] = useState("Главная");

    return (
        <div className="app">
            <Sidebar setPage={setPage} activePage={page} />

            <main>
                {page === "Главная" && <Dashboard page={page} />}
                {page === "Сканирование" && <ScanPage page={page} />}
                {page === "Мониторы" && <MonitorsPage page={page} />}
                {page === "События" && <EaventsPage page={page} />}
                {page === "Настройки" && <SettingPage page={page} />}
                {page === "Чат комюнити" && <ChatCommunityPage page={page} />}
            </main>
        </div>
    );
}

export default App;