# CRS Birth Helper

A typing helper for the "Report Birth" page of India's Civil Registration System (hospital login).
Type once from the hospital's 4-page paper form, page by page: Names, Address, Family, Hospital. The helper checks the details, fills the portal's boxes, and shows the Gujarati names to compare with the paper.

**Install:** add Tampermonkey to Chrome, then open
[madhuvan-crs-birth-helper.user.js](https://raw.githubusercontent.com/coolboss/crs-birth-helper/main/madhuvan-crs-birth-helper.user.js) and press Install.

**Any other hospital in Gujarat:** use
[gujarat-crs-birth-helper.user.js](https://raw.githubusercontent.com/coolboss/crs-birth-helper/main/gujarat-crs-birth-helper.user.js) instead. It has no hospital, city or ward filled in. Install only one of the two. It has been tested on a copy of the page, not yet on the live portal outside Vadodara, so check every box.

**What it does not do**

- It does not log in, save, submit or confirm. A person compares the page and does that.
- It does not store or send any patient details. They stay in the open page only.

Not connected with the Registrar General of India. The hospital stays responsible for every entry.

## Speaking form

[coolboss.github.io/birth-form](https://coolboss.github.io/birth-form/) is a phone page for hospital staff. They answer one question at a time by speaking Gujarati. It writes the answers in English and Gujarati and makes a WhatsApp message for the hospital. Open it as [birth-form/#office](https://coolboss.github.io/birth-form/#office) to paste that message and print the filled 4-page form.

- Needs Chrome on Android for the microphone. The browser (Google) turns the voice into text.
- The page has no server and sends nothing itself. A draft stays in that browser tab until the tab is closed or "New form" is pressed.
- Aadhaar numbers are never asked for.
