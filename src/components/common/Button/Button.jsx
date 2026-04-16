import './Button.css';

const Button = ({
    children,
    type = 'button',
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    loading = false,
    disabled = false,
    icon,
    iconPosition = 'left',
    className = '',
    onClick,
    ...props
}) => {
    const baseClass = 'btn';
    const variantClass = `btn-${variant}`;
    const sizeClass = size !== 'md' ? `btn-${size}` : '';
    const widthClass = fullWidth ? 'btn-block' : '';
    const loadingClass = loading ? 'btn-loading' : '';
    const iconOnlyClass = !children && icon ? 'btn-icon' : '';

    const classes = [
        baseClass,
        variantClass,
        sizeClass,
        widthClass,
        loadingClass,
        iconOnlyClass,
        className
    ].filter(Boolean).join(' ');

    return (
        <button
            type={type}
            className={classes}
            disabled={disabled || loading}
            onClick={onClick}
            {...props}
        >
            {icon && iconPosition === 'left' && !loading && icon}
            {children}
            {icon && iconPosition === 'right' && !loading && icon}
        </button>
    );
};

export default Button;
