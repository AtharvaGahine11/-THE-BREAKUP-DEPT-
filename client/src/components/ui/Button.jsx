import { Link } from 'react-router-dom';
import useSound from '../../hooks/useSound';

export function Button({
  variant = 'primary',
  to,
  href,
  disabled = false,
  className = '',
  onClick,
  type = 'button',
  children,
  ...rest
}) {
  const { playEffect } = useSound();
  const variantClass = `btn--${variant}`;
  const classes = `btn ${variantClass} ${className}`.trim();

  const handleClick = (event) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    playEffect('click');
    if (onClick) onClick(event);
  };

  if (to) {
    return (
      <Link
        to={to}
        className={classes}
        aria-disabled={disabled || undefined}
        onClick={handleClick}
        {...rest}
      >
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        className={classes}
        aria-disabled={disabled || undefined}
        onClick={handleClick}
        {...rest}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled}
      onClick={handleClick}
      {...rest}
    >
      {children}
    </button>
  );
}

export default Button;
