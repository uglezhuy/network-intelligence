type StatCardProps = {
    title: string;
    value: string | number;
    description: string;
};

function StatCard({ title, value, description }: StatCardProps) {
    return (
        <div className="stat-card">
            <div>{title}</div>
            <div className="stat-card-value">{value}</div>
            <div>{description}</div>
        </div>
    );
}

export default StatCard;