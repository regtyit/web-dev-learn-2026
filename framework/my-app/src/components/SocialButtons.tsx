interface SocialButtonProps {
  id: string;
  provider: string;
  onClick: () => void;
}

export const SocialButton = ({ id, provider, onClick }: SocialButtonProps) => (
  <button type="button" id={id} className="btn" data-provider={provider} onClick={onClick}>
    Войти через {provider}
  </button>
);
