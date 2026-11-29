import PageHead from '@/components/ui/PageHead';
import { SITE } from '@/lib/content';

export const metadata = { title: 'Privacy policy — 10PIXELS' };

const SECTIONS = [
  ['What we collect', 'If you request a call or email us, we receive the details you send: your name, email address and message. The site itself does not use advertising trackers.'],
  ['How we use it', 'We use your details only to reply to you and to run the project you ask about.'],
  ['Storage on your device', 'We save your theme and sound preferences in your browser’s local storage. They never leave your device.'],
  ['Sharing', 'We do not sell your data. We share it only with providers needed to deliver our services, under their own privacy terms.'],
  ['Your rights', `You can ask to see, correct or delete your data at any time by writing to ${SITE.email}.`],
];

export default function PrivacyPage() {
  return (
    <div className="page">
      <PageHead label="Legal" title="Privacy policy">
        How 10Pixels Studio handles enquiries, bookings, and your browser preferences.
      </PageHead>
      <div className="legal">
        {SECTIONS.map(([h, t]) => (
          <section key={h}><h2>{h}</h2><p>{t}</p></section>
        ))}
      </div>
    </div>
  );
}
