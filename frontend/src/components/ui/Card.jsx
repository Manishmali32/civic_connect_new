export default function Card({ className = '', children, as: Tag = 'div', ...rest }) {
  return (
    <Tag className={`rounded-2xl border border-line bg-white shadow-sm ${className}`} {...rest}>
      {children}
    </Tag>
  )
}
