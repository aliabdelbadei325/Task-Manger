import React from 'react';

const Tag = ({ text, color, onDelete }) => {
    return (
        <span
            className="premium-tag"
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 10px',
                borderRadius: '20px',
                fontSize: '11px',
                fontWeight: 600,
                background: `${color}15`,
                color: color,
                border: `1px solid ${color}30`,
                textTransform: 'uppercase',
                letterSpacing: '0.02em',
                transition: 'all 0.2s ease'
            }}
        >
            {text}
            {onDelete && (
                <button
                    onClick={onDelete}
                    style={{
                        border: 'none',
                        background: 'none',
                        color: 'inherit',
                        cursor: 'pointer',
                        padding: '0',
                        display: 'flex',
                        alignItems: 'center',
                        opacity: 0.6,
                        hover: { opacity: 1 }
                    }}
                >
                    ×
                </button>
            )}
        </span>
    );
};

export default Tag;
