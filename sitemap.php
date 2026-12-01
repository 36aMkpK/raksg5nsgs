<?php
header("Content-Type: application/xml; charset=utf-8");
$scheme = (!empty($_SERVER["HTTPS"]) && $_SERVER["HTTPS"] !== "off") ? "https" : "http";
$host = $_SERVER["HTTP_HOST"] ?? "";
$base = $host ? ($scheme . "://" . $host) : "";
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";

$urls = [
  ["/", "daily", "1.0"]
];

foreach (glob(__DIR__ . "/pages/landing/*.html") as $file) {
  $name = basename($file);
  if ($name === "watch.html") continue;
  $urls[] = ["/pages/landing/" . $name, "weekly", "0.9"];
}

foreach (glob(__DIR__ . "/pages/channels/*.html") as $file) {
  $name = basename($file);
  if ($name === "player.html") continue;
  $urls[] = ["/pages/channels/" . $name, "daily", "0.8"];
}

foreach ($urls as $u) {
  echo "  <url>\n";
  echo "    <loc>" . htmlspecialchars($base . $u[0], ENT_XML1) . "</loc>\n";
  echo "    <changefreq>{$u[1]}</changefreq>\n";
  echo "    <priority>{$u[2]}</priority>\n";
  echo "  </url>\n";
}
echo "</urlset>\n";
