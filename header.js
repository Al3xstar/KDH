(function () {
    "use strict";

    const STYLE_ID = "responsive-custom-background";

    const DESKTOP_BACKGROUND =
        "https://www.image2url.com/r2/default/images/1787736089860-8a214f2d-eb6a-4d72-9ec0-67f9d7196430.jpg";

    const MOBILE_BACKGROUND =
        "https://www.image2url.com/r2/default/images/1787736188509-a99b7286-f9f4-42a9-b28d-93a025f513ef.jpg";

    // Hapus style lama agar tidak terpasang dua kali
    document.getElementById(STYLE_ID)?.remove();

    const css = `
        /* =========================
           DESKTOP ONLY
        ========================== */

        @media screen and (min-width: 992px) {
            .c-qiOHF {
                background-image:
                    linear-gradient(
                        rgba(0, 0, 0, 0.35),
                        rgba(0, 0, 0, 0.35)
                    ),
                    url("${DESKTOP_BACKGROUND}") !important;

                background-position: center center !important;
                background-size: cover !important;
                background-repeat: no-repeat !important;
            }
        }


        /* =========================
           MOBILE ONLY
        ========================== */

        @media screen and (max-width: 991px) {
            .c-ptpKx {
                background-image:
                    linear-gradient(
                        rgba(0, 0, 0, 0.20),
                        rgba(0, 0, 0, 0.20)
                    ),
                    url("${MOBILE_BACKGROUND}") !important;

                background-position: center center !important;
                background-size: cover !important;
                background-repeat: no-repeat !important;
            }

            .c-ptpKx img[alt="header-bg"] {
                display: none !important;
            }
        }
    `;

    const style = document.createElement("style");

    style.id = STYLE_ID;
    style.type = "text/css";
    style.textContent = css;

    (document.head || document.documentElement).appendChild(style);
})();
