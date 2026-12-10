import { Clock, Facebook, Instagram, Mail, Phone, Pin, TikTok, WhatsApp } from './Icons';

export default function Footer({ settings: s }) {
  const socials = [['Instagram', s.instagram, Instagram], ['Facebook', s.facebook, Facebook], ['TikTok', s.tiktok, TikTok]].filter(([, url]) => url);
  const tel = s.phone && `tel:${s.phone.replace(/[^\d+]/g, '')}`;
  const rows = [
    [WhatsApp, 'WhatsApp', s.phone, `https://wa.me/${s.whatsapp}`],
    [Phone, 'Call', s.phone, tel],
    [Mail, 'Email', s.email, `mailto:${s.email}`],
    [Pin, 'Address', s.address],
    [Clock, 'Hours', s.hours],
  ].filter(([, , value]) => value);
  return (
    <footer id="contact" className="site-footer">
      <div className="footer-brand">
        <div className="brand">
          <img className="brand-mark" src="/img/mark-black.png" alt="" />
          <img className="brand-word" src="/img/wordmark-black.png" alt="Zentura" />
        </div>
        <p>{s.about}</p>
        <div className="socials">
          <a href={`https://wa.me/${s.whatsapp}`} aria-label="WhatsApp"><WhatsApp /></a>
          {socials.map(([name, url, Icon]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name}><Icon /></a>)}
        </div>
      </div>
      <div>
        <h2>Contact</h2>
        <ul>
          {rows.map(([Icon, label, value, href]) => (
            <li key={label}><Icon />{href ? <a href={href}>{value}</a> : <span>{value}</span>}</li>
          ))}
        </ul>
      </div>
      <div>
        <h2>Orders</h2>
        <ul className="plain">
          <li>Delivery LKR {s.deliveryFee.toLocaleString('en-US')} flat per order, {s.deliveryTime}</li>
          <li>Bank transfer or deposit</li>
          <li>Cash on delivery: LKR {s.codAdvance.toLocaleString('en-US')} advance</li>
        </ul>
      </div>
      <p className="copyright">© {new Date().getFullYear()} Zentura. All rights reserved.</p>
    </footer>
  );
}
