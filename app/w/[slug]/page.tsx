// Public waitlist landing page — /w/[slug]
// Accepts ?ref=<referral_code> query param
export default function WaitlistPage({ params }: { params: { slug: string } }) {
  return <div>Waitlist page for {params.slug} — stub</div>
}
