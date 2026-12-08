// Render the SlideCraft 0.9 demonstration with macOS AppKit and AVFoundation.
// From the repo root: swift scripts/launch/modes-film.swift
import AppKit
import AVFoundation

let width = 1280
let height = 720
let fps = 30
let out = URL(fileURLWithPath: "docs/media/launch/slidecraft-0.9.mp4")
let art = "examples/slidecraft-overview-visuals/assets/"
let previews = "docs/showcase/modes/"

func rgb(_ value: UInt32) -> NSColor {
    NSColor(srgbRed: CGFloat(value >> 16) / 255, green: CGFloat((value >> 8) & 255) / 255,
            blue: CGFloat(value & 255) / 255, alpha: 1)
}

let ink = rgb(0x101C36)
let cream = rgb(0xF5F1E8)
let blue = rgb(0x244FF1)
let sky = rgb(0x8DB3FF)
let white = rgb(0xFFFFFF)

func load(_ path: String) throws -> NSImage {
    guard let image = NSImage(contentsOfFile: path) else {
        throw CocoaError(.fileReadCorruptFile, userInfo: [NSFilePathErrorKey: path])
    }
    return image
}

let cover = try load(art + "01-cover-art.jpg")
let paper = try load(art + "02-problem-art.jpg")
let close = try load(art + "12-close-art.jpg")
let simple = try load(previews + "simple.png")
let advanced = try load(previews + "advanced.png")
let board = try load(art + "style-board.png")

func label(_ str: String, _ x: CGFloat, _ y: CGFloat, _ size: CGFloat, _ color: NSColor,
           _ weight: NSFont.Weight = .regular, _ width: CGFloat = 1100, tracking: CGFloat = 0) {
    let style = NSMutableParagraphStyle()
    style.lineSpacing = size * 0.05
    let attrs: [NSAttributedString.Key: Any] = [
        .font: NSFont.systemFont(ofSize: size, weight: weight), .foregroundColor: color,
        .paragraphStyle: style, .kern: tracking,
    ]
    let options: NSString.DrawingOptions = [.usesLineFragmentOrigin, .usesFontLeading]
    let text = str as NSString
    let bounds = text.boundingRect(with: CGSize(width: width, height: 720), options: options, attributes: attrs)
    text.draw(with: CGRect(x: x, y: y, width: width, height: ceil(bounds.height) + 2),
              options: options, attributes: attrs)
}

func fill(_ color: NSColor, _ x: CGFloat = 0, _ y: CGFloat = 0,
          _ w: CGFloat = 1280, _ h: CGFloat = 720) {
    color.setFill()
    NSBezierPath(rect: CGRect(x: x, y: y, width: w, height: h)).fill()
}

func picture(_ image: NSImage, _ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat) {
    image.draw(in: CGRect(x: x, y: y, width: w, height: h),
        from: .zero, operation: .sourceOver, fraction: 1)
}

func ease(_ t: CGFloat) -> CGFloat {
    let p = max(0, min(1, t))
    return p * p * (3 - 2 * p)
}

let lengths = [5.0, 5.0, 7.0, 7.0, 7.0, 8.0, 6.0]
let captions = [
    "Two ways to make a presentation",
    "Start with what the audience needs to decide",
    "Editable text, shapes and charts in PowerPoint",
    "Give visual impact priority wherever it serves the story",
    "Choose a design direction or let the assistant decide",
    "Reveal native steps one at a time. PDF shows the whole slide.",
    "SlideCraft 0.9.0 · eiler2005.github.io/slidecraft",
]

func frame(_ index: Int, _ t: CGFloat, _ duration: CGFloat) {
    let rise = 16 * (1 - ease(t / 0.55))
    let dark = [1, 3, 5, 6].contains(index)
    let fg = dark ? white : ink
    let tag = dark ? sky : blue
    fill(dark ? ink : cream)
    switch index {
    case 0:
        picture(cover, 0, 0, 1280, 720)
        label("SLIDECRAFT   /   0.9.0", 70, 574 + rise, 20, blue, .semibold, tracking: 2)
        label("Your argument.\nYour look.", 68, 341 + rise, 78, ink, .heavy, 610)
        label("PowerPoint, PDF and HTML.", 73, 290 + rise, 28, ink, .medium, 600)
    case 1:
        picture(paper, 0, 0, 1280, 720)
        label("THE BRIEF", 70, 570 + rise, 20, sky, .semibold, tracking: 2)
        label("The audience.\nThe decision.", 68, 348 + rise, 69, white, .heavy, 615)
        label("Give SlideCraft the goal and your sources.", 72, 275 + rise, 25, white, .medium, 600)
    case 2, 3:
        let isSimple = index == 2
        let x = 520 + 48 * (1 - ease(t / 0.7))
        fill(isSimple ? rgb(0xC6D3F9) : blue, x - 11, 124, 704, 396)
        picture(isSimple ? simple : advanced, x, 139, 704, 396)
        label(isSimple ? "SIMPLE" : "ADVANCED", 70, 512 + rise, 19, tag, .semibold, tracking: 2)
        label(isSimple ? "Ready\nto edit." : "Built\nto be seen.", 66, 308 + rise, 74, fg, .heavy, 444)
        label(isSimple ? "A library deck.\nDesign choices handled." : "Illustrate a detail, a workflow\nor an entire presentation.",
              71, 206 + rise, 27, fg, .medium, 442)
    case 4:
        label("OPTIONAL   /   GPT STYLE BOARD", 70, 634, 18, blue, .semibold, tracking: 2)
        label("See three looks before you build.", 68, 549, 54, ink, .heavy)
        let y = 93 + rise
        picture(board, 256, y, 768, 432)
        let p = ease((t - 1.8) / 0.65)
        blue.withAlphaComponent(p).setStroke()
        let edge = NSBezierPath(rect: CGRect(x: 511, y: y + 3, width: 258, height: 426))
        edge.lineWidth = 4
        edge.stroke()
    case 5:
        label("OPTIONAL   /   CLICK REVEALS", 70, 614, 18, sky, .semibold, tracking: 2)
        label("Lead the room step by step.", 68, 524, 58, white, .heavy)
        let steps = ["Brief", "Template", "Titles", "Build", "Review"]
        for (i, step) in steps.enumerated() {
            let p = ease((t - Double(i) * 1.3) / 0.38)
            let x = CGFloat(69 + i * 233)
            if i > 0 { fill(sky.withAlphaComponent(p * 0.7), x - 32, 326, 32, 3) }
            fill((i == 3 ? blue : rgb(0x293F71)).withAlphaComponent(p), x, 262, 210, 131)
            label(step, x + 24, 308 - 10 * (1 - p), 30, white.withAlphaComponent(p), .semibold, 190)
        }
    default:
        picture(close, 0, 0, 1280, 720)
        label("SLIDECRAFT   /   0.9.0", 70, 567 + rise, 19, sky, .semibold, tracking: 2)
        label("Make the\nnext deck.", 65, 328 + rise, 84, white, .heavy, 655)
        fill(rgb(0x183467), 71, 243, 499, 53)
        label("npx @eiler2005/slidecraft", 90, 260, 25, white, .medium, 506)
    }
    fill(dark ? rgb(0x0B152B) : rgb(0xE7E1D4), 0, 0, 1280, 64)
    label(captions[index], 70, 24, 18, fg, .medium, 1100)
    fill(tag, 0, 0, (CGFloat(index) + t / duration) * 1280 / CGFloat(lengths.count), 4)
}

let staging = out.deletingLastPathComponent().appendingPathComponent(".film-\(UUID().uuidString).mp4")
let writer = try AVAssetWriter(outputURL: staging, fileType: .mp4)
let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: width, AVVideoHeightKey: height,
    AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 3_900_000],
])
input.expectsMediaDataInRealTime = false
let adapter = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
    kCVPixelBufferWidthKey as String: width, kCVPixelBufferHeightKey as String: height,
])
writer.shouldOptimizeForNetworkUse = true
writer.add(input)
guard writer.startWriting() else { throw writer.error ?? CocoaError(.fileWriteUnknown) }
writer.startSession(atSourceTime: .zero)
let poster = out.deletingPathExtension().appendingPathExtension("jpg")
var count: Int64 = 0
for (i, duration) in lengths.enumerated() {
    for subframe in 0..<Int(duration * Double(fps)) {
        while !input.isReadyForMoreMediaData {
            if writer.status == .failed { throw writer.error ?? CocoaError(.fileWriteUnknown) }
            Thread.sleep(forTimeInterval: 0.004)
        }
        try autoreleasepool {
            var raw: CVPixelBuffer?
            guard let pool = adapter.pixelBufferPool,
                  CVPixelBufferPoolCreatePixelBuffer(kCFAllocatorDefault, pool, &raw) == kCVReturnSuccess,
                  let pixel = raw else { throw CocoaError(.fileWriteUnknown) }
            CVPixelBufferLockBaseAddress(pixel, [])
            guard let ctx = CGContext(data: CVPixelBufferGetBaseAddress(pixel), width: width, height: height,
                    bitsPerComponent: 8, bytesPerRow: CVPixelBufferGetBytesPerRow(pixel),
                    space: CGColorSpace(name: CGColorSpace.sRGB)!,
                    bitmapInfo: CGBitmapInfo.byteOrder32Little.rawValue | CGImageAlphaInfo.noneSkipFirst.rawValue)
            else { CVPixelBufferUnlockBaseAddress(pixel, []); throw CocoaError(.fileWriteUnknown) }
            NSGraphicsContext.saveGraphicsState()
            NSGraphicsContext.current = NSGraphicsContext(cgContext: ctx, flipped: false)
            frame(i, CGFloat(subframe) / CGFloat(fps), CGFloat(duration))
            NSGraphicsContext.restoreGraphicsState()
            if i == 0 && subframe == 30, let image = ctx.makeImage() {
                try NSBitmapImageRep(cgImage: image).representation(using: .jpeg, properties: [.compressionFactor: 0.92])?.write(to: poster)
            }
            CVPixelBufferUnlockBaseAddress(pixel, [])
            guard adapter.append(pixel, withPresentationTime: CMTime(value: count, timescale: Int32(fps))) else {
                throw writer.error ?? CocoaError(.fileWriteUnknown)
            }
            count += 1
        }
    }
}
input.markAsFinished()
writer.endSession(atSourceTime: CMTime(value: count, timescale: Int32(fps)))
let finished = DispatchSemaphore(value: 0)
writer.finishWriting { finished.signal() }
finished.wait()
guard writer.status == .completed else { throw writer.error ?? CocoaError(.fileWriteUnknown) }
guard rename(staging.path, out.path) == 0 else {
    throw NSError(domain: NSPOSIXErrorDomain, code: Int(errno))
}
print("Rendered \(count) frames at \(fps) fps to \(out.path)")
