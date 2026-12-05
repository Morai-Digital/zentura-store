export default function Footer({ settings: s }) {
  const socials = [['Instagram', s.instagram], ['Facebook', s.facebook], ['TikTok', s.tiktok]].filter(([, url]) => url);
  const rows = [
    ['WhatsApp', s.phone, `https://wa.me/${s.whatsapp}`],
    ['Call', s.phone, s.phone && `tel:${s.phone.replace(/[^\d+]/g, '')}`],
    ['Email', s.email, `mailto:${s.email}`],
    ['Address', s.address],
    ['Hours', s.hours],
  ].filter(([, value]) => value);
  return (
    <footer id="contact" className="site-footer">
      <div className="footer-brand">
        <img src="/img/wordmark-white.png" alt="Zentura" />
        <p className="mono">Wear your story</p>
        <p className="footer-about">{s.about}</p>
      </div>
      <div>
        <h2>Contact</h2>
        <dl>
          {rows.map(([label, value, href]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{href ? <a href={href}>{value}</a> : value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div>
        <h2>Orders</h2>
        <p>Delivery LKR {s.deliveryFee.toLocaleString('en-US')} flat per order, {s.deliveryTime}.</p>
        <p>Bank transfer or deposit, or cash on delivery with a LKR {s.codAdvance.toLocaleString('en-US')} advance.</p>
        {socials.length > 0 && (
          <div className="socials">
            {socials.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer">{name}</a>)}
          </div>
        )}
      </div>
      <p className="copyright mono">© {new Date().getFullYear()} Zentura. All rights reserved.</p>
    </footer>
  );
}
