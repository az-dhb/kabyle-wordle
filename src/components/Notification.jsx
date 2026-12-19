export default function Notification({ toasts }) {
  return (
    <div className="toasts" aria-live="polite" role="status">
      {toasts.map((t) => <div className="toast" key={t.id}>{t.message}</div>)}
    </div>
  );
}
