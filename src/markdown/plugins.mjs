// Markdown plugins for the project pages.
// They turn plain markdown into the HTML styled by src/components/ProjectContent.astro.
//
// A plugin is an object with one function per type of markdown node. The function
// receives each node of that type, and can replace it with ctx.replaceNode().

// Creates an HTML element. `hName` is the tag, `hProperties` its attributes.
const element = (tag, attributes, children = []) => ({
  type: 'customElement',
  data: { hName: tag, hProperties: attributes },
  children,
});

const isPolaroid = (node) => node.data?.hName === 'figure';
const isBlank = (node) => node.type === 'break' || (node.type === 'text' && !node.value.trim());

// ![Alt text](file "Caption") -> polaroid holding an image or a video loop
function polaroid({ url, alt, title }, base) {
  let media = { type: 'image', url, alt };

  if (/\.mp4$/i.test(url)) {
    if (!url.startsWith('/')) {
      throw new Error(`Video "${url}": put it in public/videos/ and write /videos/name.mp4`);
    }
    media = element('video', {
      // #t=0.001 makes every browser display the first frame before playing
      src: `${base.replace(/\/$/, '')}${url}#t=0.001`,
      ariaLabel: alt || title || 'Video loop',
      muted: true,
      loop: true,
      playsInline: true,
      preload: 'metadata',
    });
  }

  const caption = title ? [element('figcaption', {}, [{ type: 'text', value: title }])] : [];
  return element('figure', { className: ['photo-card'] }, [media, ...caption]);
}

// Returns the video id and shape when a node is a bare YouTube address, otherwise undefined
function youtubeVideo(node) {
  if (node.type !== 'link' || node.children[0]?.value !== node.url) return;
  const id = node.url.match(
    /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/,
  )?.[1];
  return id && { id, isShort: node.url.includes('/shorts/') };
}

function youtubePlayer({ id, isShort }) {
  return element('iframe', {
    // Shorts are vertical videos
    className: isShort ? ['youtube', 'youtube-short'] : ['youtube'],
    src: `https://www.youtube-nocookie.com/embed/${id}`,
    title: 'YouTube video player',
    loading: 'lazy',
    allow: 'encrypted-media; picture-in-picture; fullscreen',
    allowFullScreen: true,
    referrerPolicy: 'strict-origin-when-cross-origin',
  });
}

// Takes images, mp4 videos and YouTube links out of their paragraph.
// `base` is the folder the site is served from, added in front of the videos.
export const projectMedia = (base) => ({
  name: 'project-media',
  paragraph(node, ctx) {
    const { children } = node;
    const blocks = [];
    let text = [];
    let photos = [];

    const flushText = () => {
      if (!text.every(isBlank)) blocks.push({ type: 'paragraph', children: text });
      text = [];
    };
    const flushPhotos = () => {
      // Several photos in the same paragraph are displayed side by side
      if (photos.length > 1) blocks.push(element('div', { className: ['photo-row'] }, photos));
      else blocks.push(...photos);
      photos = [];
    };

    children.forEach((child, index) => {
      const before = children[index - 1];
      const after = children[index + 1];
      const aloneOnLine =
        (!before || before.type === 'break' || /\n\s*$/.test(before.value ?? '')) &&
        (!after || after.type === 'break' || /^\s*\n/.test(after.value ?? ''));
      const video = aloneOnLine && youtubeVideo(child);

      if (child.type === 'image') {
        flushText();
        photos.push(polaroid(child, base));
      } else if (video) {
        flushText();
        flushPhotos();
        blocks.push(youtubePlayer(video));
      } else if (!(photos.length && isBlank(child))) {
        flushPhotos();
        text.push(child);
      }
    });
    flushText();
    flushPhotos();

    const hasMedia = blocks.some((block) => block.type !== 'paragraph');
    if (hasMedia) ctx.replaceNode(node, blocks);
  },
});

// :::split ... ::: -> a text and a polaroid side by side, in the order they are written
export const splitBlocks = {
  name: 'split-blocks',
  containerDirective(node, ctx) {
    if (node.name !== 'split') {
      // Keep the content visible instead of dropping it silently
      console.warn(`[markdown] Unknown block ":::${node.name}", only ":::split" exists`);
      ctx.replaceNode(node, element('div', {}, node.children));
      return;
    }

    const photos = node.children.filter(isPolaroid);
    if (photos.length !== 1) {
      console.warn(`[markdown] ":::split" needs exactly 1 image or mp4, found ${photos.length}`);
    }

    // Consecutive texts share one column
    const columns = [];
    let textColumn;
    for (const child of node.children) {
      if (isPolaroid(child)) {
        columns.push(child);
        textColumn = undefined;
      } else {
        if (!textColumn) {
          textColumn = element('div', { className: ['split-text'] });
          columns.push(textColumn);
        }
        textColumn.children.push(child);
      }
    }
    ctx.replaceNode(node, element('div', { className: ['split'] }, columns));
  },
};
