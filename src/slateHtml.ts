import { htmlToSlate, slateToHtml, slateToHtmlConfig } from '@slate-serializers/html';

const customSlateToHtmlConfig = {
  ...slateToHtmlConfig,
  elementTransforms: {
    ...slateToHtmlConfig.elementTransforms,
    paragraph: ({ node, children }) => {
      return `<p>${children}</p>`;
    },
    'heading-one': ({ node, children }) => {
      return `<h1>${children}</h1>`;
    },
    'heading-two': ({ node, children }) => {
      return `<h2>${children}</h2>`;
    },
    'heading-three': ({ node, children }) => {
      return `<h3>${children}</h3>`;
    },
    'block-quote': ({ node, children }) => {
      return `<blockquote>${children}</blockquote>`;
    },
    'bulleted-list': ({ node, children }) => {
      return `<ul>${children}</ul>`;
    },
    'numbered-list': ({ node, children }) => {
      return `<ol>${children}</ol>`;
    },
    'list-item': ({ node, children }) => {
      return `<li>${children}</li>`;
    },
    image: ({ node, children }) => {
      return `<img src="${escapeHtml(node.url)}" alt="${escapeHtml(node.alt || '')}" />`;
    },
    video: ({ node, children }) => {
      return `<div class="video-wrapper" data-url="${escapeHtml(node.url)}" data-width="${node.width || ''}" data-height="${node.height || ''}"><iframe src="${escapeHtml(node.url)}" frameborder="0" title="${escapeHtml(node.url)}"></iframe></div>`;
    },
    'carousel-block': ({ node, children }) => {
      const slides = (node.children || []).filter(child => child.type === 'image-slide');
      const slidesData = slides.map(slide => ({
        url: slide.url || '',
        alt: slide.alt || '',
      }));
      return `<div class="carousel-block" data-slides='${escapeHtml(JSON.stringify(slidesData))}'></div>`;
    },
    'image-slide': ({ node, children }) => {
      return `<img src="${escapeHtml(node.url)}" alt="${escapeHtml(node.alt || '')}" class="carousel-slide" />`;
    },
  },
  markTransforms: {
    ...slateToHtmlConfig.markTransforms,
    bold: ({ children }) => `<strong>${children}</strong>`,
    italic: ({ children }) => `<em>${children}</em>`,
    underline: ({ children }) => `<u>${children}</u>`,
    code: ({ children }) => `<code>${children}</code>`,
    strikethrough: ({ children }) => `<s>${children}</s>`,
  },
};

const escapeHtml = (text) => {
  if (typeof text !== 'string') return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
};

const convertCustomElementToSlateNode = (element) => {
  if (!element) return null;

  // Handle carousel blocks
  if (element.classList && element.classList.contains('carousel-block')) {
    const slidesData = element.getAttribute('data-slides');
    try {
      const slides = slidesData ? JSON.parse(slidesData) : [];
      if (Array.isArray(slides)) {
        const imageSlides = slides
          .filter(slide => slide && (slide.url || slide))
          .map(slide => ({
            type: 'image-slide',
            url: (typeof slide === 'string' ? slide : slide.url) || '',
            alt: (typeof slide === 'object' && slide.alt) ? slide.alt : '',
            children: [{ text: '' }],
          }));
        return {
          type: 'carousel-block',
          children: imageSlides.length > 0 ? imageSlides : [{ text: '' }],
        };
      }
    } catch (e) {
      console.error('Error parsing carousel data:', e);
    }
  }

  // Handle video wrappers
  if (element.classList && element.classList.contains('video-wrapper')) {
    const iframe = element.querySelector('iframe');
    if (iframe) {
      return {
        type: 'video',
        url: iframe.src || '',
        width: element.getAttribute('data-width') || '',
        height: element.getAttribute('data-height') || '',
        children: [{ text: '' }],
      };
    }
  }

  // Handle standalone images
  if (element.tagName === 'IMG' && !element.closest('.carousel-block') && !element.classList.contains('carousel-slide')) {
    return {
      type: 'image',
      url: element.src || '',
      alt: element.alt || '',
      children: [{ text: '' }],
    };
  }

  return null;
};

export const deserializeFromHtml = (html) => {
  if (!html || typeof html !== 'string') {
    return [
      {
        type: 'paragraph',
        children: [{ text: '' }],
      },
    ];
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const body = doc.body;

  // Build result array by processing elements in order
  const result = [];
  
  // Process all direct children of body
  const processNode = (node) => {
    if (!node) return;
    
    // Skip non-element nodes and script/style tags
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return;
    }
    
    const tagName = node.tagName?.toLowerCase();
    if (['script', 'style', 'meta', 'link', 'title'].includes(tagName)) {
      return;
    }
    
    // Check if this is a custom element
    const customNode = convertCustomElementToSlateNode(node);
    if (customNode) {
      result.push(customNode);
      return; // Don't process children of custom elements
    }
    
    // For regular elements, let htmlToSlate handle them
    // But we need to process them in order with custom elements
    return node;
  };
  
  // First pass: identify custom elements and regular content
  const customElements = [];
  const regularElements = [];
  
  Array.from(body.childNodes).forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const customNode = convertCustomElementToSlateNode(node);
      if (customNode) {
        customElements.push({ element: node, node: customNode });
      } else {
        regularElements.push(node);
      }
    } else if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
      regularElements.push(node);
    }
  });
  
  // If we have regular elements, convert them to Slate
  if (regularElements.length > 0) {
    // Create a temporary container with just regular elements
    const tempDiv = doc.createElement('div');
    regularElements.forEach(el => {
      if (el.parentNode) {
        tempDiv.appendChild(el.cloneNode(true));
      } else {
        tempDiv.appendChild(el);
      }
    });
    
    try {
      const regularSlateNodes = htmlToSlate(tempDiv.innerHTML);
      result.push(...regularSlateNodes);
    } catch (e) {
      console.error('Error converting regular HTML to Slate:', e);
    }
  }
  
  // Insert custom elements at their original positions
  // For simplicity, append them at the end for now
  // (Position tracking would require more complex logic)
  customElements.forEach(({ node }) => {
    result.push(node);
  });
  
  // If we only have custom elements, return them
  if (result.length === 0 && customElements.length > 0) {
    return customElements.map(({ node }) => node);
  }

  // Ensure we always have at least one node
  if (result.length === 0) {
    return [
      {
        type: 'paragraph',
        children: [{ text: '' }],
      },
    ];
  }

  return result;
};

const cleanNode = (node) => {
  if (!node || typeof node !== 'object') {
    return null;
  }
  
  // Clean children array
  if (node.children && Array.isArray(node.children)) {
    const cleanedChildren = node.children
      .map(child => {
        if (typeof child === 'string') {
          // Convert string to text node
          return { text: child };
        }
        if (child && typeof child === 'object') {
          // Recursively clean child nodes
          return cleanNode(child);
        }
        // Skip null/undefined children
        return null;
      })
      .filter(child => child !== null);
    
    return {
      ...node,
      children: cleanedChildren.length > 0 ? cleanedChildren : [{ text: '' }],
    };
  }
  
  return node;
};

export const serializeToHtml = (nodes) => {
  if (!nodes || !Array.isArray(nodes)) {
    return '';
  }

  // Clean nodes to remove undefined values and fix structure
  const cleanedNodes = nodes
    .map(node => cleanNode(node))
    .filter(node => node !== null);

  if (cleanedNodes.length === 0) {
    return '';
  }

  const customElements = cleanedNodes.filter(node => 
    node && node.type && (
      node.type === 'image' || 
      node.type === 'video' || 
      node.type === 'carousel-block'
    )
  );
  const regularNodes = cleanedNodes.filter(node => 
    node && node.type && 
    node.type !== 'image' && 
    node.type !== 'video' && 
    node.type !== 'carousel-block'
  );

  let html = '';
  
  if (regularNodes.length > 0) {
    try {
      html = slateToHtml(regularNodes, customSlateToHtmlConfig);
    } catch (error) {
      console.error('Error serializing regular nodes to HTML:', error);
      html = '';
    }
  }
  
  customElements.forEach((node) => {
    try {
      if (node.type === 'image') {
        html += customSlateToHtmlConfig.elementTransforms.image({ node, children: '' });
      } else if (node.type === 'video') {
        html += customSlateToHtmlConfig.elementTransforms.video({ node, children: '' });
      } else if (node.type === 'carousel-block') {
        html += customSlateToHtmlConfig.elementTransforms['carousel-block']({ node, children: '' });
      }
    } catch (error) {
      console.error(`Error serializing ${node.type} to HTML:`, error);
    }
  });

  return html;
};
