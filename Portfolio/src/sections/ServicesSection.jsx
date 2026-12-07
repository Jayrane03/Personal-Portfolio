import { SERVICES } from '../data/portfolioData';
import KineticText from '../components/KineticText';
import { DecryptedText, Magnet, SpotlightCard } from '../components/ReactBitsMotion';
import { IconArrowRight, IconCheck } from '../components/Icons';

export default function ServicesSection({ onSelectService }) {
  return (
    <section id="services" className="section-block services-section">
      <div className="container">
        <div className="section-header-row">
          <div>
            <span className="section-eyebrow">
              <DecryptedText text="02 // Commercial Solutions" />
            </span>
            <KineticText as="h2" className="section-heading" text="Services Built for Business Outcomes" />
            <p className="section-lead">
              Whether you need a high-converting website to launch a brand or a custom MERN web
              application to run internal operations, every build is engineered for speed and ROI.
            </p>
          </div>
          <Magnet>
            <a href="#builder" className="btn-primary">
              Estimate Your Project
              <IconArrowRight size={16} />
            </a>
          </Magnet>
        </div>

        <div className="services-bento-grid">
          {SERVICES.map((service, index) => {
            const isFeature = index === 0 || index === 2 || index === 5;
            return (
              <SpotlightCard
                key={service.id}
                data-pop=""
                style={{ '--pop-i': index % 3 }}
                className={`service-card ${isFeature ? 'service-card-featured' : ''}`}
              >
                <div className="service-card-top">
                  <span className="service-tag">{service.tag}</span>
                  <span className="service-timeline">{service.timeline}</span>
                </div>

                <h3 className="service-title">{service.title}</h3>
                <p className="service-outcome">{service.outcome}</p>

                <ul className="service-deliverables">
                  {service.deliverables.map((item) => (
                    <li key={item}>
                      <IconCheck size={14} className="check-accent" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="service-card-footer">
                  <button
                    type="button"
                    className="service-action-link"
                    onClick={() => onSelectService(service)}
                  >
                    Scope this service
                    <IconArrowRight size={15} />
                  </button>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
