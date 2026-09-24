import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

/**
 * Breadcrumbs component conforming to design.md §15
 */
const Breadcrumbs = ({ items = [], className = '' }) => {
  if (!items.length) return null;

  return (
    <nav aria-label="Breadcrumb" className={`flex items-center gap-2 mb-4 text-body-sm ${className}`}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <React.Fragment key={index}>
            {index > 0 && <ChevronRight className="w-3.5 h-3.5 text-muted flex-shrink-0" />}
            {isLast ? (
              <span className="text-secondary font-medium" aria-current="page">
                {item.label}
              </span>
            ) : (
              <Link to={item.path} className="text-muted hover:text-brand transition-colors">
                {item.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;
