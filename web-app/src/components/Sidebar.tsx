import "./Sidebar.css";

type SidebarProps = {
    setPage: (page: string) => void;
    activePage: string;
};

function Sidebar({ setPage, activePage }: SidebarProps) {
    const pages = [
        "Главная",
        "Сканирование",
        "Мониторы",
        "События",
        "Настройки",
        "Чат комюнити"
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-title">
                NETWORK INTELLIGENCE
            </div>

            <nav className="sidebar-nav">
                {pages.map((item) => (
                    <button
                        key={item}
                        className={activePage === item ? "sidebar-active" : ""}
                        onClick={() => setPage(item)}
                    >
                        {item}
                    </button>
                ))}
            </nav>
        </aside>
    );
}

export default Sidebar;