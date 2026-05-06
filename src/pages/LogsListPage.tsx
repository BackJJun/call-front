import React, { useState, useEffect } from 'react';
import { FiRefreshCw, FiList, FiClock, FiMessageSquare } from 'react-icons/fi';
import { fetchLogs } from '../api/logsApi';
import { LogGroup, LogItem } from '../types/logs';
import { Pagination } from '../components/common/Pagination';
import './LogsListPage.css';

export const LogsListPage: React.FC = () => {
    const [isUnlocked, setIsUnlocked] = useState(() => {
        return sessionStorage.getItem('logs_unlocked') === 'true';
    });
    const [passwordInput, setPasswordInput] = useState('');
    const [error, setError] = useState('');

    const [logGroups, setLogGroups] = useState<LogGroup[]>([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalSessions, setTotalSessions] = useState(0);

    // Split View State
    const [selectedGroup, setSelectedGroup] = useState<LogGroup | null>(null);
    const [expandedDetailLogId, setExpandedDetailLogId] = useState<number | null>(null);

    // Constants
    const CORRECT_PASSWORD = '5748';

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (passwordInput === CORRECT_PASSWORD) {
            setIsUnlocked(true);
            sessionStorage.setItem('logs_unlocked', 'true');
            setError('');
        } else {
            setError('비밀번호가 올바르지 않습니다.');
        }
    };

    const loadLogs = async (pageNum: number) => {
        setLoading(true);
        try {
            const response = await fetchLogs(pageNum);
            setLogGroups(response.groups);
            setTotalPages(response.total_pages);
            setPage(response.page);
            setTotalSessions(response.total_sessions);
            setSelectedGroup(null); // Reset selection on reload
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isUnlocked) {
            loadLogs(page);
        }
    }, [isUnlocked, page]);

    const handleRowClick = (group: LogGroup) => {
        setSelectedGroup(group);
        setExpandedDetailLogId(null);
    };

    const toggleLogDetail = (logId: number) => {
        setExpandedDetailLogId(expandedDetailLogId === logId ? null : logId);
    };

    // Helper to get the last log of a group to display in the list
    const getLastLog = (group: LogGroup): LogItem | undefined => {
        if (!group.logs || group.logs.length === 0) return undefined;
        // Assuming logs are in order, get the last one
        return group.logs[group.logs.length - 1];
    };

    if (!isUnlocked) {
        return (
            <div className="password-lock-screen">
                <div className="lock-card">
                    <h2>접근 제한</h2>
                    <form onSubmit={handlePasswordSubmit} className="lock-form">
                        <div style={{ textAlign: 'left' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#475569' }}>비밀번호</label>
                            <input
                                type="password"
                                value={passwordInput}
                                onChange={(e) => setPasswordInput(e.target.value)}
                                placeholder="비밀번호를 입력하세요"
                                className="lock-input"
                                autoFocus
                            />
                        </div>
                        <button type="submit" className="lock-button">
                            확인
                        </button>
                    </form>
                    {error && <p className="error-message">{error}</p>}
                </div>
            </div>
        );
    }

    return (
        <div className="logs-list-container">
            {/* Page Header */}
            <div className="page-header">
                <div className="page-title-row">
                    <span className="title-icon"><FiList /></span>
                    <h1 className="page-title">시스템 로그</h1>
                </div>
                <div className="page-description">시스템의 통화 로그 및 상세 정보를 확인합니다.</div>
            </div>

            {/* Filter / Action Bar */}
            <div className="filter-section" style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="table-section-title" style={{ margin: 0 }}>
                    세션 목록
                    <span style={{ fontSize: '14px', color: '#64748b', fontWeight: 'normal', marginLeft: '8px' }}>
                        총 {totalSessions.toLocaleString()}건
                    </span>
                </div>
                <button className="btn-refresh" onClick={() => loadLogs(page)}>
                    <FiRefreshCw /> 새로고침
                </button>
            </div>

            {/* Main Content Layout */}
            <div className="logs-content-layout">
                {/* Left Panel: Session List */}
                <div className="logs-list-section">
                    <div className="logs-table-wrapper">
                        {loading ? (
                            <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>데이터를 불러오는 중입니다...</div>
                        ) : (
                            <table className="logs-table">
                                <thead>
                                    <tr>
                                        <th style={{ width: '140px' }}>Session ID</th>
                                        <th>Last Message</th>
                                        <th>Bot Response</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {logGroups.length > 0 ? (
                                        logGroups.map((group) => {
                                            const lastLog = getLastLog(group);
                                            // Handle case where no logs exist (shouldn't happen based on API)
                                            if (!lastLog) return null;

                                            // Session ID should be from log details if possible, falling back to group session_id
                                            const displaySessionId = lastLog.full_response?.session_id || group.session_id;

                                            // Handle potential null/undefined for messages safely
                                            const requestMsg = lastLog.full_request?.message || lastLog.user_message || '';
                                            const displayRequestMsg = requestMsg && requestMsg.trim() !== '' ? requestMsg : '-';

                                            return (
                                                <tr
                                                    key={group.session_id}
                                                    className={`log-row ${selectedGroup?.session_id === group.session_id ? 'selected' : ''}`}
                                                    onClick={() => handleRowClick(group)}
                                                >
                                                    <td title={displaySessionId}>{displaySessionId}</td>
                                                    <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={displayRequestMsg}>
                                                        {displayRequestMsg}
                                                    </td>
                                                    <td style={{ maxWidth: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={lastLog.bot_response}>
                                                        {lastLog.bot_response}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan={3} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                                                데이터가 없습니다.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* Pagination in Left Panel */}
                    {totalPages > 1 && (
                        <div className="pagination-container">
                            <Pagination
                                currentPage={page}
                                totalPages={totalPages}
                                onPageChange={setPage}
                            />
                        </div>
                    )}
                </div>

                {/* Right Panel: Conversation View */}
                <div className="logs-detail-section">
                    {selectedGroup ? (
                        <div className="chat-card">
                            <div className="chat-header">
                                <h3>상세 대화 내용</h3>
                                <div className="chat-header-meta">Session ID: {getLastLog(selectedGroup)?.full_response?.session_id || selectedGroup.session_id}</div>
                            </div>

                            <div className="chat-body">
                                {selectedGroup.logs.map((log) => (
                                    <React.Fragment key={log.log_id}>
                                        {/* User Message */}
                                        <div className="chat-message user">
                                            <div className="message-label">User</div>
                                            <div className="message-bubble">
                                                {log.full_request?.message || log.user_message || '(내용 없음)'}
                                            </div>
                                        </div>

                                        {/* Bot Message */}
                                        <div className="chat-message bot">
                                            <div className="message-label">Boto({log.api_path})</div>
                                            <div className="message-bubble">
                                                {log.bot_response}
                                            </div>
                                            <div className="message-meta">
                                                <span className="time-tag">
                                                    <FiClock style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                                                    {(log.elapsed_ms / 1000).toFixed(2)}s
                                                </span>
                                                <span className="time-tag" style={{ marginLeft: '8px' }}>
                                                    {new Date(log.created_at).toLocaleString('sv-SE', {
                                                        year: 'numeric',
                                                        month: '2-digit',
                                                        day: '2-digit',
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                        second: '2-digit'
                                                    }).replace('T', ' ')}
                                                </span>
                                                <button
                                                    className="detail-toggle-btn"
                                                    onClick={() => toggleLogDetail(log.log_id)}
                                                >
                                                    {expandedDetailLogId === log.log_id ? '로그 숨기기' : '로그 자세히 보기'}
                                                </button>
                                            </div>
                                        </div>

                                        {/* Collapsible JSON Detail per message step */}
                                        {expandedDetailLogId === log.log_id && (
                                            <div className="log-json-details" style={{ maxHeight: 'none', borderTop: 'none', background: 'transparent', paddingLeft: '0', paddingRight: '0' }}>
                                                <div style={{ background: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '16px', marginTop: '8px' }}>
                                                    <div className="detail-section" style={{ marginBottom: '16px' }}>
                                                        <h4>Elapsed RAG</h4>
                                                        <div style={{ fontSize: '14px', color: '#1e293b' }}>
                                                            {log.elapsed_rag ? `${log.elapsed_rag.toFixed(2)} ms` : '-'}
                                                        </div>
                                                    </div>
                                                    <div className="detail-section">
                                                        <h4>Debug Data</h4>
                                                        <pre className="json-pre" style={{ maxHeight: 'none', overflow: 'visible' }}>
                                                            {log.debug_data ? JSON.stringify(log.debug_data, null, 2) : '(데이터 없음)'}
                                                        </pre>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </React.Fragment>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="empty-selection">
                            <FiMessageSquare className="empty-icon" />
                            <p>좌측 목록에서 세션을 선택하여<br />전체 대화 내용을 확인하세요.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
