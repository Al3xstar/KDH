(function () {
    "use strict";

    const STYLE_ID = "responsive-background-overlay";

    const MOBILE_BACKGROUND_URL =
        "https://www.image2url.com/r2/default/images/1787736188509-a99b7286-f9f4-42a9-b28d-93a025f513ef.jpg";

    const DESKTOP_BACKGROUND_URL =
        "https://www.image2url.com/r2/default/images/1787736089860-8a214f2d-eb6a-4d72-9ec0-67f9d7196430.jpg";

    if (document.getElementById(STYLE_ID)) return;

    const css = `
        .c-qiOHF {
            position: relative !important;
            background-image: url("${MOBILE_BACKGROUND_URL}") !important;
            background-position: center center !important;
            background-size: cover !important;
            background-repeat: no-repeat !important;
        }

        @media (min-width: 992px) {
            .c-qiOHF {
                background-image:
                    url("${DESKTOP_BACKGROUND_URL}") !important;
            }
        }

        .c-qiOHF::before {
            content: "";
            position: absolute;
            inset: 0;
            background: rgba(0, 0, 0, 0.35);
            pointer-events: none;
            z-index: 0;
        }

        .c-qiOHF > * {
            position: relative;
            z-index: 1;
        }
    `;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = css;

    document.head.appendChild(style);
})();
