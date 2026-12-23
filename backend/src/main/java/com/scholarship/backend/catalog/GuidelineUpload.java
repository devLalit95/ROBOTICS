package com.scholarship.backend.catalog;

import com.scholarship.backend.exception.BadRequestException;
import org.apache.pdfbox.io.RandomAccessReadBuffer;
import org.apache.pdfbox.pdfparser.PDFParser;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.Writer;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Arrays;
import java.util.HexFormat;
import java.util.Locale;

record GuidelineUpload(String name, String mimeType, byte[] bytes, String sha256, Integer pageCount, Integer lineCount) {
    private static final int MAX_BYTES = 10 * 1024 * 1024;
    private static final int MAX_CHARACTERS = 250_000;
    private static final int MAX_PAGES = 100;
    private static final int MIN_TEXT_CHARACTERS = 8;
    private static final byte[] PDF_HEADER = "%PDF-".getBytes(StandardCharsets.US_ASCII);

    static GuidelineUpload read(MultipartFile file) {
        if (file.getSize() > MAX_BYTES) {
            throw new GuidelineHttpException(HttpStatus.PAYLOAD_TOO_LARGE, "Guidelines may be at most 10 MiB.");
        }
        if (file.isEmpty()) throw new BadRequestException("Choose a non-empty guideline file.");

        String name = displayName(file.getOriginalFilename());
        String extension = name.toLowerCase(Locale.ROOT);
        String mimeType;
        if (extension.endsWith(".pdf")) mimeType = "application/pdf";
        else if (extension.endsWith(".txt")) mimeType = "text/plain";
        else throw unsupported();
        String declared = file.getContentType();
        if (declared != null && !declared.isBlank() && !declared.equalsIgnoreCase("application/octet-stream")
                && !declared.split(";", 2)[0].strip().equalsIgnoreCase(mimeType)) throw unsupported();

        try {
            byte[] bytes = file.getBytes();
            if (bytes.length > MAX_BYTES) {
                throw new GuidelineHttpException(HttpStatus.PAYLOAD_TOO_LARGE, "Guidelines may be at most 10 MiB.");
            }
            boolean pdf = Arrays.equals(bytes, 0, Math.min(bytes.length, PDF_HEADER.length),
                    PDF_HEADER, 0, PDF_HEADER.length);
            if (pdf != mimeType.equals("application/pdf")) throw unsupported();
            Integer pages = pdf ? pdfPages(bytes) : null;
            Integer lines = pdf ? null : textLines(bytes);
            String digest = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
            return new GuidelineUpload(name, mimeType, bytes, digest, pages, lines);
        } catch (IOException exception) {
            throw new BadRequestException("The guideline could not be read as a valid PDF or UTF-8 text file.");
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable.", exception);
        }
    }

    private static String displayName(String supplied) {
        String name = supplied == null ? "" : supplied.replace('\\', '/');
        name = name.substring(name.lastIndexOf('/') + 1).strip();
        if (name.isBlank() || name.length() > 200 || name.codePoints().anyMatch(Character::isISOControl)) {
            throw new BadRequestException("Use a valid filename of up to 200 characters.");
        }
        return name;
    }

    private static GuidelineHttpException unsupported() {
        return new GuidelineHttpException(HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                "Use a text-based PDF or UTF-8 TXT file with a matching extension and content type.");
    }

    private static int textLines(byte[] bytes) throws IOException {
        String text = StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(bytes)).toString();
        if (text.length() > MAX_CHARACTERS) throw tooMuchText();
        if (text.codePoints().anyMatch(c -> Character.isISOControl(c) && c != '\r' && c != '\n' && c != '\t')) {
            throw new BadRequestException("The TXT file contains binary or unsupported control characters.");
        }
        if (text.codePoints().filter(Character::isLetterOrDigit).limit(MIN_TEXT_CHARACTERS).count() < MIN_TEXT_CHARACTERS) {
            throw tooLittleText();
        }
        return (int) text.lines().count();
    }

    private static int pdfPages(byte[] bytes) throws IOException {
        try (var data = new RandomAccessReadBuffer(bytes); var pdf = new PDFParser(data).parse(false)) {
            if (pdf.isEncrypted()) throw new BadRequestException("Upload a PDF without encryption.");
            int pages = pdf.getNumberOfPages();
            if (pages > MAX_PAGES) throw new BadRequestException("A PDF guideline may have at most 100 pages.");
            var counter = new BoundedTextCounter();
            new PDFTextStripper().writeText(pdf, counter);
            if (counter.lettersAndDigits < MIN_TEXT_CHARACTERS) throw tooLittleText();
            return pages;
        }
    }

    private static BadRequestException tooMuchText() {
        return new BadRequestException("A guideline may contain at most 250,000 extracted characters.");
    }

    private static BadRequestException tooLittleText() {
        return new BadRequestException("The guideline has too little extractable text. Use a text-based PDF or TXT.");
    }

    private static final class BoundedTextCounter extends Writer {
        private int characters;
        private int lettersAndDigits;

        @Override
        public void write(char[] buffer, int offset, int length) {
            characters += length;
            if (characters > MAX_CHARACTERS) throw tooMuchText();
            for (int i = offset; i < offset + length; i++) {
                if (Character.isLetterOrDigit(buffer[i])) lettersAndDigits++;
            }
        }

        @Override
        public void flush() {}

        @Override
        public void close() {}
    }
}
