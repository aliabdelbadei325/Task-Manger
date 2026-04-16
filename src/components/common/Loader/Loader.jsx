import './Loader.css';

const Loader = ({
    variant = 'spinner',
    size = 'md',
    fullscreen = false,
    className = ''
}) => {
    const containerClasses = [
        'loader-container',
        fullscreen ? 'loader-fullscreen' : '',
        className
    ].filter(Boolean).join(' ');

    const renderLoader = () => {
        switch (variant) {
            case 'dots':
                return (
                    <div className="loader-dots">
                        <div className="loader-dot" />
                        <div className="loader-dot" />
                        <div className="loader-dot" />
                    </div>
                );
            case 'pulse':
                return <div className="loader-pulse" />;
            case 'spinner':
            default:
                return <div className={`loader-spinner ${size}`} />;
        }
    };

    return (
        <div className={containerClasses}>
            {renderLoader()}
        </div>
    );
};

// Skeleton components for loading states
export const Skeleton = ({
    variant = 'text',
    width,
    height,
    className = ''
}) => {
    const variantClass = `skeleton-${variant}`;
    const classes = ['skeleton', variantClass, className].filter(Boolean).join(' ');

    const style = {
        ...(width && { width }),
        ...(height && { height })
    };

    return <div className={classes} style={style} />;
};

export default Loader;
