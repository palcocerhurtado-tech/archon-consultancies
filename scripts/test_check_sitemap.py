from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from check_sitemap import validate_sitemap

URL = "https://archonconsultancies.com/blog"
OPEN = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'


class SitemapTest(unittest.TestCase):
    def validate(self, body):
        with TemporaryDirectory() as tmp:
            file = Path(tmp, "sitemap.xml")
            file.write_text(body, encoding="utf-8")
            return validate_sitemap(file)

    def test_valid(self):
        content = f"<url><loc>{URL}</loc></url><url><loc>{URL}/guia</loc></url>"
        self.assertEqual(self.validate(OPEN + content + "</urlset>"), 2)

    def test_rejects_two_locs_in_one_url(self):
        content = f"<url><loc>{URL}</loc><loc>{URL}/otra</loc></url>"
        with self.assertRaisesRegex(ValueError, "un único <loc>"):
            self.validate(OPEN + content + "</urlset>")

    def test_rejects_duplicate_url(self):
        with self.assertRaisesRegex(ValueError, "duplicada"):
            self.validate(OPEN + f"<url><loc>{URL}</loc></url>" * 2 + "</urlset>")

    def test_rejects_missing_loc(self):
        with self.assertRaisesRegex(ValueError, "un único <loc>"):
            self.validate(OPEN + "<url/>" + "</urlset>")

    def test_rejects_malformed_xml(self):
        with self.assertRaisesRegex(ValueError, "XML no válido"):
            self.validate(OPEN + "<url>")

    def test_rejects_empty_sitemap(self):
        with self.assertRaisesRegex(ValueError, "no contiene URLs"):
            self.validate(OPEN + "</urlset>")

    def test_rejects_unexpected_host_scheme_or_fragment(self):
        for url in ("https://example.com/blog", "http://archonconsultancies.com/blog", URL + "#section"):
            with self.subTest(url=url), self.assertRaisesRegex(ValueError, "se esperaba una URL HTTPS"):
                self.validate(OPEN + f"<url><loc>{url}</loc></url></urlset>")


if __name__ == "__main__":
    unittest.main()
