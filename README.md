# TADA! 图然想起 · 产品介绍网站

双击 `index.html` 打开独立的产品介绍长网页。展开的图片、演示录像和字体都放在 `assets` 中。

## 更新横版封面视频

将横版成片存为 `assets/intro-landscape.mp4`，在 `index.html` 中用下面的元素替换 `.cover-preview` 占位区域。外层 `.landscape-phone` 是横向手机边框。视频按原始宽高比展示。可以把下方的图片说明换成成片说明。

```html
<video class="cover-video" data-loop src="assets/intro-landscape.mp4"
       preload="none" muted loop playsinline controls aria-label="TADA! 产品介绍视频"></video>
```

展示素材优先来自 11 月 29 日的「TADA-展示交付」原始录屏和灵感板原图。黑猫搜索采用「录屏」中的原片。完整演示采用 11 月 30 日的竖版「产品1」。网页视频副本保留原尺寸和画面，统一使用静音 H.264 MP4。

## 更新线上网页

[GitHub Pages](https://richardsonjeffrey989.github.io/tada-product-intro/) 从此仓库的 main 分支根目录发布。编辑本目录的网页或素材，提交并推送到 GitHub 的 main 分支。GitHub Pages 会重新部署到同一个地址。
