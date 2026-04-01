import React, { useState } from 'react';
import { X, Loader2, ShoppingBag } from 'lucide-react';
import { fetchShopifyProducts, ShopifyProduct } from '../services/shopifyService';

interface ShopifyConnectModalProps {
  onClose: () => void;
  onSelectProduct: (product: ShopifyProduct) => void;
}

export const ShopifyConnectModal: React.FC<ShopifyConnectModalProps> = ({ onClose, onSelectProduct }) => {
  const [storeDomain, setStoreDomain] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [products, setProducts] = useState<ShopifyProduct[] | null>(null);

  const handleConnect = async () => {
    if (!storeDomain.trim() || !accessToken.trim()) {
      setError('Please enter both Store Domain and Access Token.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const fetchedProducts = await fetchShopifyProducts(storeDomain, accessToken);
      setProducts(fetchedProducts);
    } catch (err: any) {
      setError(err.message || 'Failed to connect to Shopify. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-slide-up flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-green-600" />
            Connect Shopify Store
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {!products ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-500">
                Enter your Shopify Store Domain and Storefront Access Token to fetch your products.
              </p>
              
              {error && (
                <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Store Domain</label>
                <input
                  type="text"
                  placeholder="e.g. my-store.myshopify.com"
                  value={storeDomain}
                  onChange={(e) => setStoreDomain(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Storefront Access Token</label>
                <input
                  type="password"
                  placeholder="Enter your Storefront Access Token"
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <p className="text-xs text-gray-400 mt-1">
                  You can generate this in your Shopify Admin under Settings &gt; Apps and sales channels &gt; Develop apps.
                </p>
              </div>

              <button
                onClick={handleConnect}
                disabled={isLoading}
                className="w-full bg-black text-white py-3 rounded-lg font-bold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Connect & Fetch Products'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <h4 className="font-bold text-gray-900">Select a Product</h4>
              <p className="text-sm text-gray-500">Choose a product to generate a high-converting landing page for.</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {products.map((product) => (
                  <button
                    key={product.id}
                    onClick={() => onSelectProduct(product)}
                    className="flex items-center gap-4 p-3 border border-gray-200 rounded-xl hover:border-blue-500 hover:shadow-md transition-all text-left bg-white"
                  >
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                      {product.images[0] ? (
                        <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <ShoppingBag className="w-6 h-6" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h5 className="font-bold text-sm text-gray-900 truncate">{product.title}</h5>
                      <p className="text-xs text-gray-500 mt-1">{product.price}</p>
                    </div>
                  </button>
                ))}
                
                {products.length === 0 && (
                  <div className="col-span-full py-8 text-center text-gray-500">
                    No products found in this store.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
