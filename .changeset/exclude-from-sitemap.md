---
'@goldenhippo/builder-cart-schemas': patch
'@goldenhippo/builder-cart-plugin': patch
---

adds an `excludeFromSitemap` toggle to the Page model (below Robots Meta) that excludes a page from the sitemap even when it is indexable; the SEO dashboard treats such pages as not in the sitemap
