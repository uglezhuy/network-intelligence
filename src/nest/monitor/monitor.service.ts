import {
    BadRequestException,
    Injectable,
    InternalServerErrorException,
} from '@nestjs/common';

import { runMonitor, runSubdomainScan } from '../../monitor.js';
import { PrismaService } from '../prisma/prisma.service.js';

type MonitorDto = {
    target: string;
    interval_minutes: number;
    minCrtSh: number;

    telegram_user_id: string | number;
    platform: string;

    send_monitor_notificationsTG: boolean;
    send_event_notificationsTG: boolean;

    send_monitor_notificationsMAX: boolean;
    send_event_notificationsMAX: boolean;

    includeSubdomains: boolean;

    responseTimeState: boolean;
    responseTime: number;

    bodySizeState: boolean;
    bodySize: number;

    portsState: boolean;
    serverStatusState: boolean;
    dnsInfoState: boolean;


};

@Injectable()
export class MonitorService {
    constructor(
        private readonly prisma: PrismaService,
    ) { }

    // Получение мониторов пользователя
    async getMonitorsByUser(userId: string) {
        const telegramUserId = Number(userId);

        if (
            !Number.isSafeInteger(telegramUserId) ||
            telegramUserId <= 0
        ) {
            throw new BadRequestException('Некорректный User ID');
        }

        try {
            const monitorsByUser =
                await this.prisma.monitors.findMany({
                    where: {
                        telegram_user_id: BigInt(telegramUserId),
                    },
                });

            return monitorsByUser.map((monitor) => ({
                ...monitor,
                telegram_user_id:
                    monitor.telegram_user_id?.toString() ?? null,
            }));
        } catch (error) {
            console.error('Ошибка получения мониторов:', error);

            throw new InternalServerErrorException(
                'Ошибка сервера при получении мониторов',
            );
        }
    }

    // Остановка одного активного монитора
    async stopMonitor(monitorId: string) {
        const id = Number(monitorId);

        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new BadRequestException(
                'Некорректный ID монитора',
            );
        }

        try {
            const result =
                await this.prisma.monitors.updateMany({
                    where: {
                        id,
                        status: 'active',
                    },
                    data: {
                        status: 'stopped',
                    },
                });

            if (result.count === 0) {
                throw new BadRequestException(
                    'Активный монитор не найден',
                );
            }

            return {
                message: 'Монитор остановлен',
                monitorId: id,
            };
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }

            console.error('Ошибка остановки монитора:', error);

            throw new InternalServerErrorException(
                'Ошибка сервера при остановке монитора',
            );
        }
    }

    // Остановка всех активных мониторов пользователя
    async stopMyMonitors(userId: string) {
        const telegramUserId = Number(userId);

        if (
            !Number.isSafeInteger(telegramUserId) ||
            telegramUserId <= 0
        ) {
            throw new BadRequestException('Некорректный User ID');
        }

        try {
            const result =
                await this.prisma.monitors.updateMany({
                    where: {
                        telegram_user_id: BigInt(telegramUserId),
                        status: 'active',
                    },
                    data: {
                        status: 'stopped',
                    },
                });

            return {
                message: 'Активные мониторы пользователя остановлены',
                stoppedCount: result.count,
            };
        } catch (error) {
            console.error(
                'Ошибка остановки мониторов пользователя:',
                error,
            );

            throw new InternalServerErrorException(
                'Ошибка сервера при остановке мониторов пользователя',
            );
        }
    }

    // Остановка всех активных мониторов в системе.
    // Использовать только в административном сценарии.
    async stopAllMonitors() {
        try {
            const result =
                await this.prisma.monitors.updateMany({
                    where: {
                        status: 'active',
                    },
                    data: {
                        status: 'stopped',
                    },
                });

            return {
                message: 'Все активные мониторы остановлены',
                stoppedCount: result.count,
            };
        } catch (error) {
            console.error(
                'Ошибка остановки всех мониторов:',
                error,
            );

            throw new InternalServerErrorException(
                'Ошибка сервера при остановке всех мониторов',
            );
        }
    }

    // Запуск монитора
    async startMonitor(monitorId: string) {
        const id = Number(monitorId);

        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new BadRequestException(
                'Некорректный ID монитора',
            );
        }

        try {
            const result =
                await this.prisma.monitors.updateMany({
                    where: {
                        id,
                        status: 'stopped',
                    },
                    data: {
                        status: 'active',
                    },
                });

            if (result.count === 0) {
                const monitor =
                    await this.prisma.monitors.findUnique({
                        where: { id },
                    });

                if (!monitor) {
                    throw new BadRequestException(
                        'Монитор не найден',
                    );
                }

                throw new BadRequestException(
                    'Монитор уже запущен',
                );
            }

            const monitor =
                await this.prisma.monitors.findUnique({
                    where: { id },
                });

            if (!monitor) {
                throw new BadRequestException(
                    'Монитор не найден',
                );
            }

            console.log(
                'Запускаем монитор:',
                monitor.id,
                monitor.target,
                monitor.interval_minutes.toString(),
                monitor.type,
            );

            runMonitor(
                monitor.id,
                monitor.target,
                Number(monitor.interval_minutes),
                monitor.type ?? '',
                monitor.platform ?? '',
                monitor.send_monitor_notificationsTG,
                monitor.send_event_notificationsTG,
                monitor.send_monitor_notificationsMAX,
                monitor.send_event_notificationsMAX,
                monitor.telegram_user_id === null
                    ? undefined
                    : Number(monitor.telegram_user_id),
            );

            return {
                message: 'Монитор запущен',
                monitorId: id,
            };
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }

            console.error('Ошибка запуска монитора:', error);

            throw new InternalServerErrorException(
                'Ошибка сервера при запуске монитора',
            );
        }
    }

    // Удаление монитора
    async deleteMonitor(monitorId: string) {
        const id = Number(monitorId);

        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new BadRequestException(
                'Некорректный ID монитора',
            );
        }

        try {
            const monitor =
                await this.prisma.monitors.findUnique({
                    where: { id },
                });

            if (!monitor) {
                throw new BadRequestException(
                    'Монитор не найден',
                );
            }

            await this.prisma.monitors.delete({
                where: { id },
            });

            return {
                message: 'Монитор удалён',
                monitorId: id,
            };
        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }

            console.error('Ошибка удаления монитора:', error);

            throw new InternalServerErrorException(
                'Ошибка сервера при удалении монитора',
            );
        }
    }

    // Добавление монитора

    async addMonitor(data: MonitorDto) {
        const parameters = [
            {
                parameter: 'responseTime',
                enabled: data.responseTimeState,
                threshold: data.responseTime,
                min_diff_to_report: null,
            },
            {
                parameter: 'bodySize',
                enabled: data.bodySizeState,
                threshold: data.bodySize,
                min_diff_to_report: null,
            },
            {
                parameter: 'ports',
                enabled: data.portsState,
                threshold: null,
                min_diff_to_report: null,
            },
            {
                parameter: 'serverStatus',
                enabled: data.serverStatusState,
                threshold: null,
                min_diff_to_report: null,
            },
            {
                parameter: 'dnsInfo',
                enabled: data.dnsInfoState,
                threshold: null,
                min_diff_to_report: null,
            },
        ];
        try {
            const monitor = await this.prisma.monitors.create({
                data: {
                    target: data.target,
                    interval_minutes: data.interval_minutes,
                    subdomain_scan_interval_hours: data.minCrtSh,
                    status: 'active',
                    type: 'monitors',
                    platform: data.platform,
                    telegram_user_id: BigInt(data.telegram_user_id),

                    send_monitor_notificationsTG:
                    data.send_monitor_notificationsTG,
                    send_event_notificationsTG:
                    data.send_event_notificationsTG,
                    send_monitor_notificationsMAX:
                    data.send_monitor_notificationsMAX,
                    send_event_notificationsMAX:
                    data.send_event_notificationsMAX,

                    subdomain_scan_enabled: data.includeSubdomains,

                    // Сохраняем параметры мониторинга
                    parameters: {
                        create: parameters,
                    },
                },
            });

            runMonitor(
                monitor.id,
                monitor.target,
                Number(monitor.interval_minutes),
                monitor.type ?? '',
                monitor.platform ?? '',
                monitor.send_monitor_notificationsTG,
                monitor.send_event_notificationsTG,
                monitor.send_monitor_notificationsMAX,
                monitor.send_event_notificationsMAX,
                monitor.telegram_user_id === null
                    ? undefined
                    : Number(monitor.telegram_user_id),
            );

            runSubdomainScan(
                monitor.target,
                monitor.id,
                Number(monitor.subdomain_scan_interval_hours),
            );

            return {
                message: 'Монитор добавлен',
                monitorId: monitor.id,
            };
        } catch (error) {
            console.error('Ошибка добавления монитора:', error);

            throw new InternalServerErrorException(
                'Ошибка сервера при добавлении монитора',
            );
        }
    }


    // Получение результатов мониторинга по ID
    async getMonitorResult(monitorId: number) {
        return await this.prisma.monitor_results.findMany({
            where: {
                monitor_id: monitorId,
            },
            orderBy: {
                created_at: 'desc',
            },
        });
    }

    // Получение истории мониторинга
    async getMonitorHistory(
        monitorId: number,
        period?: string,
    ) {
        const hoursByPeriod: Record<string, number> = {
            '1h': 1,
            '6h': 6,
            '24h': 24,
            '7d': 24 * 7,
            '30d': 24 * 30,
        };

        const hours = period
            ? hoursByPeriod[period]
            : undefined;

        const monitorHistory =
            await this.prisma.monitor_results.findMany({
                where: {
                    monitor_id: monitorId,
                    ...(hours !== undefined && {
                        created_at: {
                            gte: new Date(
                                Date.now() -
                                hours * 60 * 60 * 1000,
                            ),
                        },
                    }),
                },
                orderBy: {
                    created_at: 'asc',
                },
            });

        return monitorHistory.map((row) => {
            const data =
                typeof row.data === 'string'
                    ? JSON.parse(row.data)
                    : row.data;

            return {
                id: row.id,
                time: row.created_at,
                status: data?.http?.status ?? null,
                responseTime:
                    data?.http?.responseTime ?? null,
                bodySizeKB:
                    data?.http?.bodySizeKB ?? null,
                fullDattaOnlyForTesting: data,
            };
        });
    }

    // Получение всех активных мониторов.
    // Используется при запуске API.
    async getActiveMonitors() {
        try {
            return await this.prisma.monitors.findMany({
                where: {
                    status: 'active',
                },
            });
        } catch (error) {
            console.error(
                'Ошибка получения активных мониторов:',
                error,
            );

            throw new InternalServerErrorException(
                'Ошибка сервера при получении активных мониторов',
            );
        }
    }


    // Получение статистики конкретного монитора
// Получение статистики конкретного монитора
// Получение статистики конкретного монитора
    async getMonitorStatistics(monitorId: number) {

        if (!Number.isSafeInteger(monitorId) || monitorId <= 0) {
            throw new BadRequestException(
                'Некорректный ID монитора',
            );
        }

        try {
            // Получаем сам монитор
            const monitor = await this.prisma.monitors.findUnique({
                where: {
                    id: monitorId,
                },
            });

            if (!monitor) {
                throw new BadRequestException(
                    'Монитор не найден',
                );
            }

            // Общее количество всех проверок
            const totalChecks = await this.prisma.monitor_results.count({
                where: {
                    monitor_id: monitorId,
                },
            });

            // Получаем статистику обычных HTTP-проверок
            const statistics = await this.prisma.$queryRaw<
                {
                    availability: number | null;
                    averageResponseTime: number | null;
                    lastResponseTime: number | null;
                    lastCheckedAt: Date | null;
                    lastHttpStatus: number | bigint | null;                }[]
            >`
            SELECT
                CAST(
                    ROUND(
                        100.0 * SUM(
                            CASE
                                WHEN CAST(
                                    JSON_UNQUOTE(
                                        JSON_EXTRACT(data, '$.http.status')
                                    ) AS UNSIGNED
                                ) BETWEEN 200 AND 399
                                THEN 1 ELSE 0
                            END
                        ) / NULLIF(COUNT(*), 0),
                        1
                    ) AS DOUBLE
                ) AS availability,

                CAST(
                    ROUND(
                        AVG(
                            CAST(
                                JSON_UNQUOTE(
                                    JSON_EXTRACT(data, '$.http.responseTime')
                                ) AS DECIMAL(10, 2)
                            )
                        ),
                        0
                    ) AS DOUBLE
                ) AS averageResponseTime,

                CAST((
                    SELECT
                        JSON_UNQUOTE(
                            JSON_EXTRACT(data, '$.http.responseTime')
                        )
                    FROM monitor_results
                    WHERE monitor_id = ${monitorId}
                      AND result_type = 'monitor'
                    ORDER BY created_at DESC
                    LIMIT 1
                ) AS DOUBLE) AS lastResponseTime,

                (
                    SELECT created_at
                    FROM monitor_results
                    WHERE monitor_id = ${monitorId}
                      AND result_type = 'monitor'
                    ORDER BY created_at DESC
                    LIMIT 1
                ) AS lastCheckedAt,

                (
                    SELECT
                        CAST(
                            JSON_UNQUOTE(
                                JSON_EXTRACT(data, '$.http.status')
                            ) AS SIGNED
                        )
                    FROM monitor_results
                    WHERE monitor_id = ${monitorId}
                      AND result_type = 'monitor'
                    ORDER BY created_at DESC
                    LIMIT 1
                ) AS lastHttpStatus

            FROM monitor_results
            WHERE monitor_id = ${monitorId}
              AND result_type = 'monitor'
        `;

            const result = statistics[0];

            return {
                monitorId: monitor.id,
                target: monitor.target,
                status: monitor.status,
                interval_minutes: monitor.interval_minutes.toString(),

                totalChecks,

                availability:
                    result?.availability === null ||
                    result?.availability === undefined
                        ? null
                        : Number(result.availability),

                averageResponseTime:
                    result?.averageResponseTime === null ||
                    result?.averageResponseTime === undefined
                        ? null
                        : Number(result.averageResponseTime),

                lastResponseTime:
                    result?.lastResponseTime === null ||
                    result?.lastResponseTime === undefined
                        ? null
                        : Number(result.lastResponseTime),

                lastCheckedAt: result?.lastCheckedAt ?? null,

                lastHttpStatus:
                    result?.lastHttpStatus === null ||
                    result?.lastHttpStatus === undefined
                        ? null
                        : Number(result.lastHttpStatus),
            };

        } catch (error) {
            if (error instanceof BadRequestException) {
                throw error;
            }

            console.error(
                'Ошибка получения статистики монитора:',
                error,
            );

            throw new InternalServerErrorException(
                'Ошибка сервера при получении статистики',
            );
        }
    }










}