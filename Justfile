default: build sign publish

build:
    pnpm build

sign:
    gpg --sign -u 7231804B052C670F15A6771DB918086ED8045B91 --detach-sign --batch --yes dist/lcsc-coupon-helper.user.js

publish:
    rsync -rcvP \
        dist/lcsc-coupon-helper.user.js \
        dist/lcsc-coupon-helper.user.js.sig \
        opilio.s.xvnet0.eu.org:dist/lcsc-coupon-helper/

rb:
    pnpm build
    mv dist/lcsc-coupon-helper.user.js lcsc-coupon-helper.user.1.js
    pnpm build
    diff lcsc-coupon-helper.user.1.js dist/lcsc-coupon-helper.user.js
    rm lcsc-coupon-helper.user.1.js
