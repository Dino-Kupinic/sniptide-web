;<?php http_response_code(403); /*
; PrivateBin's defaults, except that the traffic limiter reads the visitor address from
; X-Forwarded-For, as it does behind a reverse proxy.
[main]

[traffic]
limit = 10
header = "X_FORWARDED_FOR"
;*/
