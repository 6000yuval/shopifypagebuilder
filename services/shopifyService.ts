export interface ShopifyProduct {
  id: string;
  title: string;
  description: string;
  images: string[];
  price: string;
}

export const fetchShopifyProducts = async (storeDomain: string, accessToken: string): Promise<ShopifyProduct[]> => {
  const query = `
    {
      products(first: 20) {
        edges {
          node {
            id
            title
            description
            images(first: 5) {
              edges {
                node {
                  url
                }
              }
            }
            variants(first: 1) {
              edges {
                node {
                  price {
                    amount
                    currencyCode
                  }
                }
              }
            }
          }
        }
      }
    }
  `;

  const cleanDomain = storeDomain.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const endpoint = `https://${cleanDomain}/api/2024-01/graphql.json`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': accessToken,
    },
    body: JSON.stringify({ query }),
  });

  if (!response.ok) {
    throw new Error('Failed to fetch products from Shopify');
  }

  const data = await response.json();
  
  if (data.errors) {
    throw new Error(data.errors[0].message);
  }

  return data.data.products.edges.map((edge: any) => {
    const node = edge.node;
    const priceObj = node.variants.edges[0]?.node.price;
    const price = priceObj ? `${priceObj.currencyCode} ${priceObj.amount}` : '';
    
    return {
      id: node.id,
      title: node.title,
      description: node.description,
      images: node.images.edges.map((imgEdge: any) => imgEdge.node.url),
      price,
    };
  });
};
