# Brief: turning the kids' English game into paid store apps (checked December 2026)

**Recommendation:** Wrap the game with Capacitor. Replace browser speech with pre-recorded audio, keeping native text-to-speech as a fallback. Bundle an open-licensed emoji set and save progress with a native storage plugin. Charge through "free + one-time unlock." Launch on Google Play first and start its 14-day closed test right away. Build iOS in parallel on a cloud Mac. Unless schools or teachers adopt the app, expect income at hobby level.

## 1. How to get from a web game to the stores
- **Capacitor (recommended).** It turns the existing HTML/JS into apps for both stores from one codebase. It gives you native plugins for speech, storage and in-app purchase. The current stable line is 8.x (8.5 came out in July 2026). It needs Xcode 26 and supports iOS 15+ ([Capacitor iOS](https://capacitorjs.com/docs/ios), [8.5](https://ionic.io/blog/capacitor-8-5-released)). Capacitor 9 was forecast for late November 2026, but I could not confirm it has shipped, so stay on 8.x ([roadmap](https://ionic.io/blog/?p=6904)).
- **PWA + TWA (Bubblewrap / PWABuilder).** This is Android-only. The app runs inside the user's Chrome, so `speechSynthesis` keeps working. The cost is that you must host the game on your own domain and set up Digital Asset Links ([Chrome docs](https://developer.chrome.com/docs/android/trusted-web-activity/quick-start)). iOS has no equivalent, and a plain PWA cannot be listed in the App Store. Fine for an Android experiment, but not the main path.
- **Other options:** Cordova is legacy. React Native or Flutter would mean rewriting the game. Neither is worth it here.
- **Apple guideline 4.2** rejects apps that are just "a repackaged website." A self-contained game that works offline clears this ([guidelines](https://developer.apple.com/app-store/review/guidelines/)).
- **What a Mac with Xcode is for:** compiling, signing and uploading the iOS build. Since 28 April 2026, uploads must be built with Xcode 26 and the iOS 26 SDK ([Apple](https://developer.apple.com/news/upcoming-requirements/)). Testing on a real iPhone goes through TestFlight.
- **Ways to build iOS without owning a Mac:**
  - **Codemagic:** individuals get 500 free macOS M2 minutes a month, then about $0.095 per minute ([docs](https://docs.codemagic.io/billing/pricing/)).
  - **GitHub Actions macOS runners:** free on public repos, billed at the higher macOS rate on private repos. The exact 2026 rates were inconsistent across sources ([GitHub](https://docs.github.com/en/billing/managing-billing-for-github-actions/about-billing-for-github-actions)).
  - **Ionic Appflow is not an option.** Ionic stopped new sales in February 2025, and vendors report it shuts down at the end of 2027 ([Ionic](https://ionic.io/blog/?p=6282)).
  - A used Mac mini still makes debugging much easier.
- **Android requirement:** new apps must target API 36 (deadline was 31 August 2026) ([Google](https://support.google.com/googleplay/android-developer/answer/11926878)).

## 2. Technical problems to fix
- **Pronunciation will not work on Android as built.** Chromium switched off the Web Speech API inside Android WebView in 2015 ([issue](https://issues.chromium.org/41172064)). Chromium developers state that "Android WebView… does not support Web Speech API" ([blink-dev](https://groups.google.com/a/chromium.org/g/blink-dev/c/XpkevOngqUs)). A user report on WebView 138 still found `speechSynthesis` undefined ([Xibo](https://community.xibo.org.uk/t/android-player-speechsynthesis-web-speech-api-unavailable-in-webview-chromium-138/38219)). The pronunciation feature would fail silently.
- **iOS is unreliable.** Inside iOS apps, `speechSynthesis` is usually present, but developers report a limited voice list that changed between iOS 17 and 18 ([Apple forums](https://developer.apple.com/forums/thread/764438)). Apple does not document this officially, so test on real devices.
- **Fix, in order of preference:**
  - **Best: pre-recorded audio files** for the fixed word list. Same voice on every device, works offline, only a few MB.
  - **Fallback: native text-to-speech** through `@capacitor-community/text-to-speech`, which offers speak, language, rate, voice listing, and an Android check that voice data is installed ([README](https://cdn.jsdelivr.net/npm/@capacitor-community/text-to-speech@8.0.0/README.md)). Capawesome's Speech Synthesis plugin is an alternative ([docs](https://capawesome.io/plugins/speech-synthesis/)). Quality depends on each phone's speech engine.
- **Licensing for AI-generated voices:**
  - **Google Cloud TTS:** you may use the generated audio files in your apps under Google Cloud terms ([quotas page](https://cloud.google.com/text-to-speech/quotas)). The free tier is about 1M characters a month for Neural2 voices ([pricing](https://cloud.google.com/text-to-speech/pricing)), so a word list costs roughly nothing.
  - **Amazon Polly:** you can store and replay generated speech at no extra cost ([FAQ](https://aws.amazon.com/polly/faqs/)).
  - **ElevenLabs:** the free plan carries no commercial license. The audio must be generated while on a paid plan ([help](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform)).
  - **OpenAI TTS:** you must tell users the voice is AI-generated ([docs](https://developers.openai.com/api/docs/guides/text-to-speech)).
  - Never clone a real person's voice without written consent. Keep a record of which plan you used and when.
- **Emoji:**
  - **The Apple rule (guideline 4.5.6):** apps may use Unicode characters that iOS displays as Apple emoji. Apple emoji may not be embedded in the app binary or used on other platforms. In practice, don't put screenshots showing Apple emoji in the Google Play listing.
  - **Past enforcement:** in 2018 Apple rejected some apps that used emoji as game sprites or buttons, though enforcement was inconsistent ([Emojipedia](https://blog.emojipedia.org/apples-emoji-crackdown/)).
  - **Android differences:** Android phones draw emoji with Google's Noto or Samsung's own set. Older phones show blank boxes for newer emoji.
  - **Recommendation: bundle one open-licensed set as SVG files** so the art looks the same everywhere. Options: Twemoji v17 (art under CC-BY 4.0; a credit on the About screen is enough) ([repo](https://github.com/jdecked/twemoji)), Noto Emoji (fonts OFL 1.1, images Apache 2.0) ([repo](https://github.com/googlefonts/noto-emoji)), or Microsoft Fluent Emoji (MIT) ([Microsoft](https://microsoft.design/articles/designing-in-the-opensource/)).
- **Offline:** bundle every file inside the app, with no CDN scripts and no Google Fonts. In a kids' app, those calls also count as sending data to a third party.
- **Saving progress:** the operating system may delete a web view's localStorage or IndexedDB when the phone runs low on space. Use `@capacitor/preferences` instead ([Capacitor](https://capacitorjs.com/docs/guides/storage)). Having no accounts and no server keeps privacy obligations minimal.
- **Sound effects (not verified):** test Web Audio with the iPhone silent switch on, and check that sound starts after the first tap.

## 3. Costs and accounts
- **Apple Developer Program:** $99 a year, charged in local currency. An Israeli sole proprietor (עוסק) should enroll as an **individual**. An organization account needs a registered legal entity, a D-U-N-S number and a website on its own domain ([Apple](https://developer.apple.com/programs/enroll/)).
- **Google Play:** $25 one-time fee plus ID verification ([Google](https://support.google.com/googleplay/android-developer/answer/6112435)).
  - **Closed-test rule:** personal accounts created after 13 November 2023 need at least 12 testers opted in continuously for at least 14 days before applying for production. If a tester opts out and back in, their count restarts. Google says production review usually takes 7 days or less ([Google](https://support.google.com/googleplay/android-developer/answer/14151465)).
  - Organization accounts skip the closed-test rule but need a D-U-N-S number.
- **Store commission:**
  - **Apple:** the Small Business Program charges 15% for developers under $1M a year. You must enroll ([Apple](https://developer.apple.com/app-store/small-business-program/)).
  - **Google, in Israel:** still the older 15% on the first $1M, and you must enroll in the 15% tier ([15% tier](https://support.google.com/googleplay/android-developer/answer/10632485)).
  - Google's new structure (10% service fee plus 5% billing fee) started in the US, EEA and UK on 30 June 2026. It has not reached Israel, and Google has given no date for the rest of the world ([fees](https://support.google.com/googleplay/android-developer/answer/112622), [blog](https://android-developers.googleblog.com/2026/06/play-expanded-billing.html)).
- **EU listing:** if you earn money in EU storefronts, you must declare "trader" status, and your address, phone and email are shown publicly. On Apple, not distributing in the EU avoids this ([Apple](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements)). A Hebrew app loses little by skipping the EU at first.
- **Israeli tax, headline level only (confirm with an accountant, רו"ח):**
  - VAT is 18%.
  - **I could not verify whether Apple or Google collect and pay Israeli VAT** on Israeli customers' purchases. Earlier proposals to make the app stores liable (2016 and 2023) were dropped, and I found no law enacted in 2026 ([vatcalc](https://www.vatcalc.com/israel/israel-vat-foreign-digital-services-2022/), [Herzog](https://herzoglaw.co.il/en/news-and-insights/new-proposed-legislation-foreign-companies-that-provide-digital-services-to-an-israeli-resident-shall-be-liable-to-vat-in-israel/)). Check the tax sections in App Store Connect and Play Console.
  - Open a tax file as עוסק פטור (2026 turnover ceiling ₪122,833) or as עוסק מורשה ([Bizportal](https://www.bizportal.co.il/additives/312/vat-dealer-status-ca.html)).
  - The store payouts come from foreign companies. Whether that counts as a zero-VAT export of services is a question for the accountant.
  - Submit the US tax form (W-8BEN) in both store consoles.

## 4. Kids-app rules and what the app must add
- **Apple Kids Category (guidelines 1.3 and 5.1.4):**
  - No outbound links, purchases or other distractions unless they sit behind a parental gate.
  - No third-party analytics or advertising, apart from narrow exceptions.
  - No personal or device information sent to third parties.
  - Choose an age band: 5 and under, 6–8, or 9–11.
  - Wording like "For Kids" in the listing is reserved for the Kids Category ([guidelines](https://developer.apple.com/app-store/review/guidelines/), [kids page](https://developer.apple.com/app-store/kids-apps/)).
- **Google Families Policy** ([Google](https://support.google.com/googleplay/android-developer/answer/9893335)):
  - Declare the target audience in Play Console.
  - Do not request the advertising ID (AD_ID permission), device identifiers or location.
  - Use only SDKs approved for children's apps.
  - Follow COPPA and GDPR.
- **Paperwork required even if you collect nothing:** Google requires the Data safety form and a privacy policy linked both in Play Console and inside the app ([Google](https://support.google.com/googleplay/android-developer/answer/10787469)).
- **Teacher Approved is not available.** It excludes language-learning apps, and Hebrew is not a supported language ([Google](https://support.google.com/googleplay/android-developer/answer/10075896)).
- **Privacy laws:**
  - **COPPA (US):** the amended rule's compliance date was 22 April 2026 ([Federal Register](https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule)). It barely applies if the app collects no personal information.
  - **GDPR (EU):** the age of consent for children's data is 13 to 16, depending on the country.
  - **Israel:** Amendment 13 to the Privacy Protection Law took effect on 14 August 2025. Israel has no separate children's privacy law ([LoC](https://www.loc.gov/item/global-legal-monitor/2025-11-17/israel-amendment-to-privacy-protection-law-goes-into-effect/), [Chambers](https://chambers.com/practice-guides/guides/data-protection-privacy-2026/israel/law-and-practice)).
- **What to add before submitting:**
  - A Hebrew parental gate, with a voice prompt for children who can't read yet. It must guard purchases, the privacy-policy link, "rate us" and the contact email.
  - A "Restore Purchases" button.
  - A privacy policy in Hebrew and English on a free web page.
  - Apple privacy label set to "Data Not Collected," and the same answer in Google's Data safety form.
  - The age-rating questionnaire (IARC) in Play Console.
  - Remove any analytics, CDN files or web fonts, and confirm the Android manifest has no AD_ID or location permission.
  - An in-app purchase plugin that talks directly to Apple and Google billing. RevenueCat is reportedly fine if it uses no advertising IDs and no tracking prompt, but that is a community statement, not official ([forum](https://community.revenuecat.com/sdks-51/how-should-i-answer-app-review-questions-about-the-kids-category-3041)).

## 5. Making money, and the Israeli market
- **Choosing a model:**
  - **Paid upfront:** downloads collapse. On Google Play, a free app can never be changed to paid ([Google](https://support.google.com/googleplay/android-developer/answer/6334373)).
  - **Subscription:** needs a steady flow of new content, and parents dislike them. Reviews complain about trial-cancellation traps ([TinyTap Trustpilot](https://www.trustpilot.com/review/tinytap.com)).
  - **Recommended: free download plus a one-time unlock.** The first unit is free, and unlocking everything costs about ₪24.90–39.90.
  - Turn on Apple Family Sharing for the unlock ([Apple](https://developer.apple.com/help/app-store-connect/configure-in-app-purchase-settings/turn-on-family-sharing-for-in-app-purchases)). Google's Family Library does not share in-app purchases ([Google](https://support.google.com/googleplay/answer/7007852)).
- **Price benchmark:** subscription apps in the education category have a median price of $9.99 a month or $44.99 a year ([RevenueCat](https://www.revenuecat.com/state-of-subscription-apps-2026-education)).
- **What competitors charge:**
  - **Lingokids:** about $13.49 a month or $161.88 a year on its website ([help](https://help.lingokids.com/hc/en-us/articles/9522217000209-How-much-does-Plus-subscription-cost)).
  - **Duolingo ABC:** free and ad-free ([App Store](https://apps.apple.com/us/app/learn-to-read-duolingo-abc/id1440502568)).
  - **Khan Academy Kids:** completely free, run by a nonprofit ([App Store](https://apps.apple.com/app/1378467217)).
  - **TinyTap:** about $4.99 a month or $59.99 a year, with higher store tiers ([CSM](https://www.commonsensemedia.org/app-reviews/tinytap-kids-learning-games)).
  - **Matific:** "from $6.99 a month," not confirmed ([Matific](https://www.matific.com/us/en-us/home/parents)).
  - Big free apps set parents' price expectation at zero. The paid ones win with large content libraries and marketing budgets.
- **Israeli market:**
  - About 3.19M under-18s at the end of 2024, 62.8% of them aged 0–9, so roughly 2.0M ([Ynet/CBS](https://www.ynetnews.com/article/h1mp0cklbe)).
  - Android was about 67–71% of Israeli mobile use from June to September 2026 ([StatCounter](https://gs.statcounter.com/os-market-share/mobile/israel)).
  - My own rough estimate: after excluding Arabic-speaking and most Haredi homes, the realistic audience is a few hundred thousand families.
- **Hebrew-first competitors:**
  - **Akademik Junior:** English vocabulary, claims Ministry of Education approval, subscriptions ₪49.90 a month to ₪419.90 a year, yet only 46 iOS ratings ([App Store](https://apps.apple.com/il/app/%D7%90%D7%A7%D7%93%D7%9E%D7%99%D7%A7-%D7%92%D7%95%D7%A0%D7%99%D7%95%D7%A8/id1658832601)).
  - **Helen Doron's app:** partly locked to students enrolled in its courses.
  - **Novakid Junior:** free, ages 2–6, launched in Israel in July 2025 ([JPost](https://www.jpost.com/consumerism/article-860448)).
  - **Schools:** ELSA is entering middle schools through Safe School ([Ynet](https://www.ynetnews.com/tech-and-digital/article/rkuxwd3cgx)).
- **Realistic revenue:**
  - Across 115,000+ apps, only about 17% of new subscription apps reach $1k a month within two years, and 4.6% reach $10k. The middle half of apps earn $16–429 a month one year after launch ([RevenueCat summary](https://ppc.land/the-app-middle-class-is-dying-and-revenuecats-data-shows-exactly-how-fast/)). These are apps already built to make money.
  - **My estimate for an Israel-only launch:** 1,000–10,000 downloads in year one, 2–5% of them buying at about ₪30, which gives **roughly ₪1,000–15,000 a year**. Getting to ₪50,000+ takes adoption by teachers or schools, or a viral push through parent channels.
  - **Why most apps earn little:** nobody finds them, the Hebrew market is small, strong free competitors exist, and kids' apps can't use ads or ad targeting to grow.
- **What drives downloads:**
  - Hebrew store optimization (ASO): keywords like "אנגלית לילדים," "משחקי אנגלית" and "כיתה א'" in the title and subtitle, plus Hebrew screenshots and video.
  - Parent WhatsApp groups for classes and kindergartens, which can also supply the 12+ Google testers.
  - English teachers and kindergarten teachers.
  - Parent groups on Facebook and Instagram.
  - Asking satisfied parents for ratings.

## 6. Launch plan for a non-developer with an AI coding assistant
1. **Week 0–1, accounts and paperwork.** Open a tax file. Enroll with Google Play (personal account) and Apple (individual). Publish the privacy policy page. Recruit 15–20 Android testers from parent groups, more than 12 to leave a margin.
2. **Week 1–2, convert the app with the AI assistant.** Set up Capacitor. Pre-generate the audio and add native text-to-speech as a fallback. Bundle Twemoji or Noto. Switch saving to the Preferences plugin. Remove all external resources. Add the parental gate, then the icon, splash screen and Hebrew store listing.
3. **Week 2, start the Google closed test.** Run an internal test first, then start the 14-day closed test.
4. **Week 2–4, iOS in parallel.** Build in Codemagic, test via TestFlight, then submit to the Kids Category. Apple doesn't require a closed test.
5. **Week 4–6, launch.** Apply for Google Play production and launch on both stores. Launch the first version free, or with the one-time unlock already in. Adding in-app purchase means signing the paid-apps agreements and entering bank and tax details, which adds about 1–2 weeks.
6. **After launch.** Push the app through parent groups and teachers, collect ratings, and add content units.

**Why Google Play first:** about 70% of Israeli phones run Android, the fee is $25 one-time, and no Mac is needed. Start the 14-day test as early as possible, and do the iOS work while it runs. **Both stores live in about 5–7 weeks.**
