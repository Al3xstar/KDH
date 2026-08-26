(function () {
    "use strict";

    const STYLE_ID = "responsive-custom-background";

    const DESKTOP_BACKGROUND =
        "https://www.image2url.com/r2/default/images/1787736089860-8a214f2d-eb6a-4d72-9ec0-67f9d7196430.jpg";

    const MOBILE_BACKGROUND =
        "https://www.image2url.com/r2/default/images/1787736188509-a99b7286-f9f4-42a9-b28d-93a025f513ef.jpg";

    // Mencegah style terpasang dua kali
    const oldStyle = document.getElementById(STYLE_ID);

    if (oldStyle) {
        oldStyle.remove();
    }

    const css = `
        /* =========================
           DESKTOP ONLY
        ========================== */

        @media (min-width: 992px) {
            .c-qiOHF {
                position: relative !important;
                overflow: hidden !important;
                background:
                    url("${DESKTOP_BACKGROUND}")
                    center center / cover no-repeat !important;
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
                position: relative !important;
                z-index: 1 !important;
            }
        }


        /* =========================
           MOBILE ONLY
        ========================== */

        @media (max-width: 991px) {
            .c-ptpKx {
                position: fixed !important;
                overflow: hidden !important;
                background:
                    url("${MOBILE_BACKGROUND}")
                    center center / cover no-repeat !important;
            }

            .c-ptpKx img[alt="header-bg"] {
                display: none !important;
            }

            .c-ptpKx::before {
                content: "";
                position: absolute;
                inset: 0;
                background: rgba(0, 0, 0, 0.20);
                pointer-events: none;
                z-index: 0;
            }

            .c-ptpKx > * {
                position: relative !important;
                z-index: 1 !important;
            }
        }
    `;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = css;

    (document.head || document.documentElement).appendChild(style);
})();
