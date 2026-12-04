import React, { useEffect, useState } from 'react';
import axios from 'axios';

export const BackendWakeBanner: React.FC = () => {
    const [isWakingUp, setIsWakingUp] = useState(false);
    const [elapsedSeconds, setElapsedSeconds] = useState(0);

    useEffect(() => {
        let activeRequests = 0;
        let wakeTimer: ReturnType<typeof setTimeout> | null = null;

        const reqInterceptor = axios.interceptors.request.use((config) => {
            activeRequests++;
            if (activeRequests === 1 && !wakeTimer) {
                wakeTimer = setTimeout(() => {
                    setIsWakingUp(true);
                }, 3000); // Only show banner if backend takes > 3s (cold start)
            }
            return config;
        });

        const finishRequest = () => {
            activeRequests = Math.max(0, activeRequests - 1);
            if (activeRequests === 0) {
                if (wakeTimer) {
                    clearTimeout(wakeTimer);
                    wakeTimer = null;
                }
                setIsWakingUp(false);
                setElapsedSeconds(0);
            }
        };

        const resInterceptor = axios.interceptors.response.use(
            (response) => {
                finishRequest();
                return response;
            },
            (error) => {
                finishRequest();
                return Promise.reject(error);
            }
        );

        return () => {
            axios.interceptors.request.eject(reqInterceptor);
            axios.interceptors.response.eject(resInterceptor);
            if (wakeTimer) clearTimeout(wakeTimer);
        };
    }, []);

    useEffect(() => {
        if (!isWakingUp) return;
        const interval = setInterval(() => {
            setElapsedSeconds((prev) => prev + 1);
        }, 1000);
        return () => clearInterval(interval);
    }, [isWakingUp]);

    if (!isWakingUp) return null;

    const statusMessage =
        elapsedSeconds < 12
            ? 'Waking up the tournament server & database...'
            : 'Almost ready — backend server & PostgreSQL compute are finishing startup (~90s)...';

    return (
        <div
            style={{
                backgroundColor: '#fef3c7',
                borderBottom: '1px solid #f59e0b',
                color: '#92400e',
                padding: '10px 16px',
                fontSize: '14px',
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                position: 'sticky',
                top: 0,
                zIndex: 1000,
            }}
        >
            <span
                style={{
                    width: '14px',
                    height: '14px',
                    border: '2px solid #d97706',
                    borderTopColor: 'transparent',
                    borderRadius: '50%',
                    display: 'inline-block',
                    animation: 'saas-spin 0.8s linear infinite',
                }}
            />
            <span>
                {statusMessage} ({elapsedSeconds + 3}s)
            </span>
        </div>
    );
};

export const SkeletonCardGrid: React.FC<{ count?: number; gridStyle: React.CSSProperties }> = ({
    count = 3,
    gridStyle,
}) => {
    return (
        <div style={gridStyle}>
            {Array.from({ length: count }).map((_, idx) => (
                <div
                    key={idx}
                    className="saas-shimmer-card"
                    style={{
                        backgroundColor: '#ffffff',
                        borderRadius: '12px',
                        padding: '20px',
                        border: '1px solid #e2e8f0',
                        minHeight: '140px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                    }}
                >
                    <div className="saas-shimmer-line" style={{ width: '35%', height: '18px' }} />
                    <div className="saas-shimmer-line" style={{ width: '75%', height: '22px' }} />
                    <div className="saas-shimmer-line" style={{ width: '90%', height: '14px' }} />
                </div>
            ))}
        </div>
    );
};