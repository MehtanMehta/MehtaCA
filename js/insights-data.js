/* Insights posts: the list behind the Insights page, the Research menu and "From our desk" on the Home page.
   To publish a post:
   1. Copy templates/insight-post.html to insights/<slug>/index.html and write the article.
   2. Add an entry below. Newest posts appear first, whatever their order here.

   category: one of "Direct Tax", "GST", "Audit", "Company Law", "FEMA", "General" (the page filters)
   section:  one of the keys in MKA_SECTIONS below (the Research menu)
   draft:    true hides the post from every listing

   Suggested first articles (from the content brief):
   - What changes for taxpayers under the Income-tax Act, 2025
   - A year-end compliance checklist for private limited companies
   - FEMA reporting when a startup receives foreign investment
   - GST input tax credit: common reconciliation mistakes
   - How to prepare for a statutory audit
   - Form 15CA and 15CB: when a foreign remittance needs a certificate
*/
window.MKA_SECTIONS = {
  'income-tax-updates': 'Income Tax Updates',
  'gst-updates': 'GST Updates',
  'companies-act-roc-updates': 'Companies Act and ROC Updates',
  'fema-rbi-updates': 'FEMA and RBI Updates',
  'icai-updates': 'ICAI Updates',
  'case-laws': 'Case Laws',
  'featured-articles': 'Featured Articles',
  'webinars-events': 'Webinars and Events',
  'monthly-newsletter': 'Monthly Newsletter'
};

window.MKA_INSIGHTS = [
  /* Example entry: copy, fill in and remove "draft: true" to publish.
  {
    slug: 'gst-input-tax-credit-reconciliation-mistakes',
    title: 'GST input tax credit: common reconciliation mistakes',
    date: '2027-01-15',
    author: 'Kinjal Mehta',
    category: 'GST',
    section: 'gst-updates',
    readingTime: 5,
    tags: ['GST', 'ITC', 'GSTR-2B'],
    excerpt: 'First line of the article, shown in listings.',
    draft: true
  },
  */
];
