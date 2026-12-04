'use strict';

/**
 * Approved CiaoNest help knowledge used by the website chatbot.
 * Answers must stay within this content — no general/world knowledge.
 */

const { MASTER_KB } = require('./chatbot-master-kb');

const CORE = [
  ['What is CiaoNest?', "CiaoNest is Pakistan's student accommodation platform. We help you find verified hostels, apartments, and shared rooms near universities — with search filters, reviews, and direct landlord contact."],
  ['Who can use CiaoNest?', 'Students looking for housing, property owners listing accommodation, and university staff exploring partnerships can all use CiaoNest. Create a free account to save favourites and apply for programs like referrals.'],
  ['Which cities and universities are covered?', 'We are actively focused on Lahore and major campus areas, with listings tied to nearby universities. Coverage is expanding — use the homepage search to see what is available for your university or area.'],
  ['How do I search for a property?', "From the homepage, use the search bar to pick a university, area, and budget. You can also switch to AI Search and describe what you need in plain language for tailored suggestions."],
  ['What does a verified listing mean?', 'Verified listings have been reviewed by our team. We check landlord identity, photos, and stated facilities before publishing so you get a more accurate picture before you contact anyone.'],
  ['Can I compare multiple properties?', 'Yes. Browse featured and latest listings, open property details to see facilities, rent, location, and student reviews. Save properties to your account when logged in for easy comparison later.'],
  ['How do I contact a landlord?', 'Each listing includes contact options such as in-app messaging, WhatsApp, or phone — depending on what the landlord provides. Always confirm details directly before paying any deposit.'],
  ['Do I need an account to browse?', 'No — you can search and view listings without signing up. An account lets you save favourites, manage your profile, and participate in programs like referrals.'],
  ['How do I create an account?', 'Click Register in the top navigation and complete the sign-up form. You can also use Google sign-up when available. Use a valid email so we can reach you about inquiries.'],
  ['I forgot my password — what should I do?', "Use the password reset option on the login screen if available, or contact us with your registered email and we will help you regain access."],
  ['Does CiaoNest handle rent payments?', 'CiaoNest connects you with landlords; payment terms are agreed between you and the property owner. Methods vary by listing. Always get rent, deposit, and move-in dates confirmed in writing before transferring money.'],
  ['Is my booking guaranteed through CiaoNest?', 'We verify listings and partners, but the rental agreement is between you and the landlord. We recommend visiting the property (or a trusted representative), reading reviews, and documenting agreed terms.'],
  ['What if the property is not as advertised?', 'Report the listing through our support channels with photos or messages as evidence. We investigate misleading listings and may remove or update them, and guide you on next steps.'],
  ['How are landlords verified?', 'Landlords submit identity and property documentation. Our team reviews CNIC and listing details before approval. Only vetted partners can publish on CiaoNest.'],
  ['Are student reviews real?', 'Reviews come from students who have interacted with or stayed at properties. We moderate abusive or clearly fake content. Read multiple reviews for a balanced view.'],
  ['How do I submit a complaint?', 'Contact us with your property reference, description of the issue, and any supporting evidence. Our team tracks complaints and works toward resolution according to our platform policies.'],
  ['How does the referral program work?', 'Apply from the Referral Program section on our homepage. When someone you refer completes a verified booking through CiaoNest, both of you may receive platform rewards according to current program rules.'],
  ['When do I receive referral rewards?', 'Rewards are typically credited after the referred booking is verified as complete. Timing and eligibility depend on the active program — we will confirm details when you apply.'],
  ['Can hostel owners join the referral program?', 'The program is open to students and partners. Select your user type when applying. Property partners may have separate partnership options — contact us for details.'],
  ['How do I list my property on CiaoNest?', "Register as a property partner or contact us to start onboarding. You will need to provide verification documents and accurate listing information including photos, rent, facilities, and location near universities."],
  ['What are the fees for listing?', 'Listing terms depend on your partnership plan. Reach out through our Contact page for current pricing and onboarding steps for hostels, hotels, and private landlords.'],
  ['Can universities partner with CiaoNest?', 'Yes. We work with institutions to offer trusted housing options for students. University staff can apply via the referral/partnership form or contact us directly to discuss institutional onboarding.'],
  ['How do I contact CiaoNest support?', 'Use the Contact or Help pages on the website, or email info@ciaonest.com. Phone support is listed as +92 329 3444576 on the site.'],
  ['What is AI Search?', 'AI Search lets you describe housing needs in English, Urdu, or Roman Urdu. CiaoNest converts your description into filters (university, gender, budget, room type, amenities) and searches real listings in our database.'],
  ['Does AI invent listings?', 'No. Search, recommendations, and listing details come from published CiaoNest listings. AI only helps organize filters, alternatives, and listing copy from information you or landlords provide.'],
  ['How do AI recommendations work when there is no exact match?', 'If no listing matches every filter, we show nearby alternatives with a match score and reasons (budget, location, room type, amenities). Percentages are based on those criteria, not popularity alone.'],
  ['Can landlords create listings with AI?', 'Yes. Verified landlords can paste raw property notes. AI organizes title, description, amenities, rules, and pricing from that text only. Landlords must review, edit, and publish themselves. AI must not invent facilities or prices.'],
  ['Who reviews listings before they go live?', 'Landlords submit listings for review. Admins check details, photos, and verification status. Students only see Active listings that have been published.'],
  ['Can I save properties?', 'Yes, when you are logged in as a student. Use the save/heart action on listing cards. Saved homes appear in your student dashboard.'],
  ['How do I message a landlord?', 'Open a listing and use in-app messages when available. Keep conversations on the platform so you have a record of what was agreed.'],
  ['Is CiaoNest only for students?', 'CiaoNest is built for student housing. Landlords list student-oriented properties. University staff can partner with us. General long-term family housing is not the primary product.'],
];

const CITIES = [
  'Lahore', 'Islamabad', 'Rawalpindi', 'Karachi', 'Faisalabad', 'Multan',
  'Peshawar', 'Gujranwala', 'Sialkot', 'Quetta',
];

const UNIVERSITIES = [
  'UCP', 'FAST', 'LUMS', 'NUST', 'Punjab University', 'UET', 'COMSATS',
  'GCU', 'UMT', 'ITU', 'NCA', 'Kinnaird', 'FC College', 'Bahria University',
];

const AMENITIES = [
  'WiFi', 'meals or mess', 'AC', 'laundry', 'parking', 'generator backup',
  'security', 'study room', 'attached bathroom', 'furnished rooms',
];

const TOPICS = [
  ['How do I filter by budget?', 'Use the budget range on search or the properties page. AI Search also understands phrases like “under 20 hazar” and converts them to a maximum monthly rent in PKR.'],
  ['How do I filter by gender?', 'Listings can be for male students, female students, or mixed. Choose gender on the properties filters or mention it in AI Search (for example, girls hostel).'],
  ['What room types are available?', 'CiaoNest listings include hostels, shared rooms, private rooms, apartments, and portions. Availability depends on what landlords have published.'],
  ['Do listings include photos?', 'Yes. Landlords upload photos (and sometimes video). Our team reviews listing media. Always visit in person when possible because photos can still differ from current condition.'],
  ['Can I search in Urdu?', 'Yes. AI Search accepts English, Urdu, and Roman Urdu / Roman English and maps your request to structured filters against real listings.'],
  ['What if AI Search is unclear?', 'If something important is missing (for example private vs shared), the product may ask a short follow-up or you can add it in filters on the properties page.'],
  ['Are prices in PKR?', 'Yes. Monthly rent on CiaoNest is shown in Pakistani Rupees (PKR) as provided by the landlord and stored in our database. AI does not invent rent amounts.'],
  ['Does CiaoNest set the rent?', 'No. Landlords set rent and deposit. CiaoNest displays the amounts they enter. We do not currently provide an AI pricing advisor that says whether rent is high or low.'],
  ['Can I pay a deposit on CiaoNest?', 'Deposits are arranged with the landlord. Confirm the amount, refund rules, and receipt in writing. CiaoNest does not automatically collect rent for every listing.'],
  ['How do I report a fake listing?', 'Use the report action on the listing or contact support with the listing link, screenshots, and what looked wrong. Admins review reports; listings are not auto-deleted by AI.'],
  ['What is a draft listing?', 'Landlords can save listings as drafts while they add photos and details. Drafts are not visible to students until submitted, reviewed, and set to Active.'],
  ['What does Pending mean for a listing?', 'Pending means the landlord submitted the listing for admin review. Students cannot see it until it is approved and published.'],
  ['What does Active mean?', 'Active listings are live for students to search, view, and inquire about, subject to remaining available rooms.'],
  ['Can landlords edit after publishing?', 'Yes. Landlords can update details from their dashboard. Material changes may be reviewed according to platform process. Students should re-check rent and availability before paying.'],
  ['How do available rooms work?', 'Landlords enter total rooms and available rooms. Occupancy can show available, almost full, or fully occupied. Treat this as landlord-reported and confirm before moving in.'],
  ['Do I need CNIC as a student?', 'Browsing does not require CNIC. Landlords may ask for student ID or CNIC when you apply or visit. Follow the landlord’s lawful onboarding process and never share documents with unknown third parties off-platform if you are unsure.'],
  ['How do landlords verify with CNIC?', 'Landlords upload identity documents in the landlord verification flow. Admins review them. Students do not see internal verification scores.'],
  ['Where is the landlord dashboard?', 'Verified landlords use the CiaoNest landlord web app (local default port 5174 in development) to manage listings, leads, bookings, messages, and ledger items.'],
  ['Where is the student dashboard?', 'Logged-in students can open the dashboard from the website to manage saved listings, messages, bookings, profile, referrals, jobs, and opportunities.'],
  ['Does CiaoNest have an admin panel?', 'Yes. Admins manage users, listings, reports, blogs, and operations. Duplicate or fraud flags are admin-only and are not shown to students or landlords as internal scores.'],
  ['Will the chatbot answer questions not in your help content?', 'No. The website chatbot answers only from approved CiaoNest help information. If something is not covered, it will say it does not have that information.'],
  ['Can the chatbot book a room for me?', 'No. The chatbot explains how CiaoNest works. To inquire or book, use listing contact options and confirm terms with the landlord.'],
  ['Is there a mobile app?', 'CiaoNest is designed to work well on mobile browsers. Use the website search, listings, and dashboard from your phone.'],
  ['How do I list with AI as a landlord?', 'In the landlord app, open Create Listing and use Create listing with AI. Paste raw notes (price, location, facilities). Review the organized title, description, amenities, rules, and pricing, then edit and submit for review.'],
  ['What must landlords not let AI invent?', 'Amenities, facilities, prices, locations, and claims that were not in the landlord’s own notes. AI only structures and polishes provided information.'],
  ['How do I find housing near my campus?', 'Search by university or area, or describe it in AI Search (for example “near UCP”). Listings can be linked to nearby universities by the landlord.'],
  ['What should I check before paying?', 'Confirm rent, deposit, meals, Wi-Fi, gender policy, curfew/rules, remaining rooms, and visit if you can. Get terms in writing. Use listing reports if details look misleading.'],
  ['How do reviews get summarized?', 'When there are enough real reviews, CiaoNest can summarize likes, concerns, and overall sentiment from those reviews only — it must not invent complaints or praise.'],
  ['Does CiaoNest show distance to university?', 'Listings may include location, map pin, and nearby universities. Treat distances as approximate. We do not make unsupported safety claims about neighborhoods.'],
  ['How do I apply to jobs or opportunities?', 'Logged-in students can browse careers and dashboard opportunities, then submit applications according to each posting’s instructions.'],
  ['What is the Help page?', 'The Help page on the student website groups FAQs about getting started, search, accounts, bookings, verification, referrals, and landlord partners.'],
  ['What social channels does CiaoNest use?', 'CiaoNest publishes Facebook, Instagram, LinkedIn, and YouTube links in the website footer. Support questions should still go through Contact or email for a record.'],
];

function cityPairs() {
  return CITIES.flatMap((city) => [
    [`Do you have student housing in ${city}?`, `CiaoNest listings are published by verified landlords and are strongest around major campuses. Use search with city or area set to ${city} (or AI Search mentioning ${city}) to see currently Active listings. Coverage varies and is expanding.`],
    [`How do I search hostels in ${city}?`, `On the homepage or properties page, choose ${city} as the city (or type it in AI Search). You can add university, budget, gender, and amenities. Results come from live CiaoNest listings, not invented properties.`],
    [`Are listings in ${city} verified?`, `Published listings go through CiaoNest review. Verification still means team checks of landlord identity and listing details — not a guarantee of every room’s current condition. Confirm with the landlord and visit when you can. Filter to ${city} to see what is live.`],
  ]);
}

function universityPairs() {
  return UNIVERSITIES.flatMap((uni) => [
    [`Is there housing near ${uni}?`, `Many CiaoNest listings are tagged to nearby universities. Search by university (${uni}) or describe “near ${uni}” in AI Search. We only show properties landlords have published and admins have activated.`],
    [`How do I find a girls hostel near ${uni}?`, `Use AI Search or filters: university ${uni}, gender female/girls, and room type hostel if you want a hostel. If nothing matches exactly, the properties page can suggest nearby alternatives with reasons.`],
    [`Can I get a private room near ${uni} under a budget?`, `Set university to ${uni}, room type to private, and your max rent. If no exact match exists, CiaoNest may recommend similar Active listings and explain budget or room-type differences.`],
  ]);
}

function amenityPairs() {
  return AMENITIES.map((item) => [
    `Do listings include ${item}?`,
    `Landlords mark facilities on each listing (for example ${item}). Filters and AI Search can look for that amenity. Only trust amenities the listing actually lists — CiaoNest AI must not invent facilities.`,
  ]);
}

function extraPairs() {
  const extras = [];
  const roles = [
    ['student', 'Search listings, save homes, message landlords, leave reviews, use referrals, and apply to jobs/opportunities from the student website and dashboard.'],
    ['landlord', 'After verification, create or AI-organize listings, upload photos, manage leads/bookings/messages, and submit listings for admin review from the landlord app.'],
    ['admin', 'Admins review listings, landlord verification, reports, and platform content. Internal duplicate flags and quality monitoring stay in the admin panel.'],
  ];
  for (const [role, duties] of roles) {
    extras.push([`What can a ${role} do on CiaoNest?`, duties]);
    extras.push([`How does the ${role} log in?`, `Each role uses CiaoNest authentication for their app (student website, landlord app, or admin panel). Use the correct portal for your account type. Password reset is available from the login screens.`]);
  }

  const pages = [
    ['About', 'The About page explains CiaoNest’s mission for trusted student housing in Pakistan.'],
    ['Contact', 'Use Contact to send an inquiry to the CiaoNest team. You can also email info@ciaonest.com or call +92 329 3444576.'],
    ['Policies', 'Platform policies are published on the Policies page of the student website. Read them for acceptable use and listing rules.'],
    ['Terms', 'Terms of use are on the Terms page. The rental contract itself is still between student and landlord.'],
    ['Blog', 'The Blog shares housing tips and CiaoNest updates. Blog posts are not a substitute for live listing data.'],
    ['Careers', 'Open roles appear on the Careers page. Apply through the posted process.'],
    ['Support', 'Support and complaints can be started from the Support/Help areas. Include listing references and evidence.'],
  ];
  for (const [name, text] of pages) {
    extras.push([`What is on the ${name} page?`, text]);
    extras.push([`Where do I find ${name}?`, `Open ${name} from the CiaoNest website navigation or footer. ${text}`]);
  }

  const safety = [
    ['Should I pay before visiting?', 'Prefer visiting (or sending a trusted person) and getting written terms before transferring deposits. Report pressure tactics or mismatch with the listing.'],
    ['Does CiaoNest guarantee safety of an area?', 'No. We do not make unsupported safety claims. Use maps, visits, and your own judgment. Location notes should stay factual (distance, nearby campuses/services when known).'],
    ['Can AI tell me if a listing is overpriced?', 'Not in this phase. CiaoNest does not provide an AI pricing assistant that labels rent as over or under market.'],
    ['Can AI estimate my living costs besides rent?', 'No. CiaoNest does not include an AI budget advisor for transport, food, or other living costs in this phase.'],
    ['Who sees duplicate listing scores?', 'Only admins. Students and landlords do not see internal duplicate or fraud scores. AI may flag for review; it does not auto-ban or auto-delete.'],
  ];
  extras.push(...safety);

  const more = [
    ['How do I change my student profile?', 'Log in and open the student dashboard Profile or Settings pages to update contact details used for inquiries and recommendations.'],
    ['Why do recommendations need my university?', 'Personalized home recommendations work better when your profile includes university, budget, and preferences. Guests still see featured and search results.'],
    ['What is occupancy Almost full?', 'The landlord reported few remaining rooms. Confirm availability directly because occupancy can change quickly.'],
    ['What is occupancy Fully occupied?', 'The landlord marked no remaining rooms. You can still view the listing but should not expect an immediate room unless they update availability.'],
    ['Can I upload a video of my property?', 'Yes, verified landlords can upload listing videos along with photos from the listing form media step.'],
    ['How many photos should I upload?', 'Upload clear, honest photos of rooms and common areas. Listings with better photos tend to get more student interest. Do not use misleading images.'],
    ['Does AI enhance listing photos?', 'CiaoNest may offer presentation improvements (brightness, crop, naming). It must not add fake furniture, hide defects, or invent facilities in photos.'],
    ['How do I submit a listing for review?', 'In the landlord form, complete required fields and photos, then submit. Status becomes Pending until an admin approves it to Active.'],
    ['Why was my listing rejected?', 'Admins may reject incomplete, inaccurate, or policy-violating listings. Check the landlord dashboard for notes, fix the issues, and resubmit.'],
    ['Can students see rejected listings?', 'No. Students only browse Active published listings.'],
    ['How do leads work for landlords?', 'When students inquire, landlords see leads in the landlord app and can mark contacted or closed.'],
    ['How do bookings work?', 'Landlords track inquiries, scheduled visits, completed visits, and booked rooms in the bookings section. The legal rental agreement remains with the parties.'],
    ['Is there a ledger for landlords?', 'Yes. The landlord app includes a ledger for payment records according to CiaoNest’s landlord billing/process. Proof uploads may be required where the product asks for them.'],
    ['How do complaints appear for landlords?', 'Student complaints related to a listing can show in the landlord complaints area so they can respond according to platform process.'],
    ['Can I reply to reviews?', 'Landlords can view reviews in their dashboard and reply where the product allows. Keep replies factual and professional.'],
    ['Does Google login work?', 'Google sign-up/sign-in is available when configured. You can also register with email on the student or landlord portals.'],
    ['What language is the website in?', 'The student website is primarily English, with AI Search supporting Urdu and Roman Urdu queries for housing search.'],
    ['How do I clear search filters?', 'On the properties page, use Clear filters to reset university, budget, gender, amenities, and keyword.'],
    ['What does the match percentage mean?', 'On no-exact-match recommendations, the percentage reflects how well an Active listing fits your stated filters (budget, location, room type, gender, amenities). 90–100% Excellent, 80–89% Strong, 70–79% Good alternative, 50–69% Similar option.'],
    ['Why did you recommend a listing above my budget?', 'If no exact match exists, alternatives may be slightly above budget. The card should say so. You stay in control and can ignore those options.'],
    ['Can I list a co-ed hostel?', 'Yes. Landlords set gender to Mixed when the property accepts mixed occupancy, subject to their house rules and admin review.'],
    ['What is a portion?', 'A portion is a property type landlords can select (part of a house). Students can filter or search for apartments/portions depending on published listings.'],
    ['Do you show maps?', 'Yes. The properties browse page includes a map of listing pins when coordinates exist. Property details can also show location.'],
    ['How do I pin my property as a landlord?', 'On the listing location step, search the address and place the map pin. Latitude and longitude are stored with the listing.'],
    ['Can I add a university that is missing?', 'Landlords can add a nearby university reference from the listing form when the product provides that drawer, subject to admin/data rules.'],
    ['Can I add a new area?', 'Landlords can add an area for their city from the listing form when that drawer is available.'],
    ['What facilities can I tag?', 'Preset facilities include WiFi, laundry, mess/meals, AC, CCTV, security, bathrooms, heating, furnishing, study room, gym, kitchen, parking, generator, water filtration, housekeeping, rooftop, lounge, elevator, transport, balcony, appliances, and more. Custom facilities can be added within limits.'],
    ['Does CiaoNest moderate messages?', 'Use in-app messaging for a record. Report abuse through support. Do not share one-time passwords or make off-platform payments you cannot verify.'],
    ['How fast is AI Search?', 'AI Search is meant to be a quick parse into filters, then a normal database search. If the AI service is unavailable, CiaoNest falls back to keyword search.'],
    ['What if Gemini is down?', 'Search still works with keyword/fallback filters. Listing organize may use a local parser. The chatbot still answers from the approved knowledge base even if the generative model is unavailable.'],
    ['Who owns listing content?', 'Landlords provide listing text and photos. They must review AI-organized copy before submit. CiaoNest publishes what they confirm, subject to review.'],
    ['Can I delete my listing?', 'Landlords and admins can remove listings according to role permissions in their apps. Students cannot delete landlord listings.'],
    ['How do featured listings work?', 'Admins may feature listings. Featured homes can appear more prominently on the homepage or browse, in addition to normal search ranking.'],
    ['Is there a referral reward for landlords?', 'Partnership and referral options exist; select the correct user type when applying. Contact CiaoNest for current partner terms — they are not decided by the chatbot.'],
    ['What email does CiaoNest use?', 'The public contact email listed on the site is info@ciaonest.com.'],
    ['What is CiaoNest’s phone number?', 'The public phone listed on the site is +92 329 3444576.'],
    ['Does CiaoNest own or manage the properties?', 'No. CiaoNest is a technology platform that connects students with landlords and hostel operators. CiaoNest does not own, lease, manage, operate, or guarantee any property unless explicitly stated otherwise.'],
    ['What do the Terms of Service cover?', 'The Terms of Service on the website govern use of the CiaoNest platform. By using the site you agree to those Terms. The rental agreement for a room is still between the student and the landlord.'],
    ['Does CiaoNest inspect every property in person?', 'CiaoNest reviews listing information and landlord verification documents. It does not automatically inspect, endorse, or guarantee every property. Visit the property and confirm details before paying.'],
    ['Are AI recommendations a guarantee I will like a home?', 'No. AI search and recommendations help match published listings to filters you provide. They are not a guarantee of suitability, safety, or availability. You stay in control of which listing you contact.'],
    ['Who is responsible for house rules and deposits?', 'House rules, deposits, refunds, and move-in dates are agreed between the student and the landlord. Confirm them in writing. CiaoNest does not automatically collect rent for every listing.'],
    ['What is prohibited on CiaoNest?', 'Do not post fake listings, harass users, share others’ documents without permission, or use the platform for fraud. Report abuse through Support. CiaoNest may suspend accounts that break the Terms.'],
    ['How is my account data used?', 'Account and inquiry data is used to operate CiaoNest (login, messages, listings, support). See the Privacy Policy on the Policies page for details. Do not share one-time passwords with anyone claiming to be support.'],
    ['Can CiaoNest change or remove listings?', 'Yes. Admins may approve, reject, feature, or remove listings that are incomplete, misleading, or against platform policies. Students only see Active published listings.'],
    ['How do I stop using CiaoNest?', 'You can stop using the website at any time. Contact support if you need help with account access. Landlords should complete any outstanding listing or ledger items according to their dashboard.'],
    ['Does using CiaoNest replace a written rental contract?', 'No. Always document rent, deposit, duration, and rules with the landlord. CiaoNest messages can help you keep a record, but they are not a substitute for a clear rental agreement.'],
    ['What should I do if a user disputes a booking?', 'Raise the issue through Support or complaints with evidence. CiaoNest can help review listing accuracy and user reports. Disputes over money or possession may still need to be resolved between the parties or under applicable law.'],
    ['Is CiaoNest available as a marketplace only in Pakistan?', 'CiaoNest is Pakistan’s student accommodation platform, focused on campus housing. Use search to see current cities and universities with Active listings.'],
    ['What is CiaoNest’s mission?', 'CiaoNest exists to help students find verified, more transparent housing near universities, and to help landlords list accurately — reducing reliance on unverified social-media groups.'],
  ];
  extras.push(...more);

  return extras;
}

function buildEntries() {
  const raw = [
    ...MASTER_KB,
    ...CORE,
    ...TOPICS,
    ...cityPairs(),
    ...universityPairs(),
    ...amenityPairs(),
    ...extraPairs(),
  ];

  const seen = new Set();
  const entries = [];
  for (const [question, answer] of raw) {
    const key = question.trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    entries.push({ id: entries.length + 1, question: question.trim(), answer: answer.trim() });
  }
  return entries;
}

const ENTRIES = buildEntries();

module.exports = {
  ENTRIES,
  MASTER_KB,
  UNKNOWN_REPLY:
    "I don't have that information in CiaoNest's approved help content. Please contact the CiaoNest team on WhatsApp/phone +92 329 3444576, email info@ciaonest.com or support@ciaonest.com, or use the Help/Contact pages.",
};
