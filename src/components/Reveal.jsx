import { useInView } from '../hooks/useInView.js';

export default function Reveal({ as: Tag = 'div', className = '', delay = 0, children, ...rest }) {
  const [ref, seen] = useInView({ once: true, margin: '0px 0px -8% 0px' });
  return (
    <Tag ref={ref} className={`reveal ${seen ? 'seen' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
}
