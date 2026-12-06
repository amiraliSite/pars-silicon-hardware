'use client';

import { useEffect, useState } from 'react';
import StoreHeader from '@/components/StoreHeader';
import MobileBottomNav from '@/components/MobileBottomNav';
import WavyHeroSlider from '@/components/WavyHeroSlider';
import ProductCatalog from '@/components/ProductCatalog';
import OrderTrackingSection from '@/components/OrderTrackingSection';
import StoreFooter from '@/components/StoreFooter';
import CartGatewayDrawer, {
  type CartItem,
  type DrawerMode,
} from '@/components/CartGatewayDrawer';
import {
  INITIAL_MEMBERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_REQUESTS,
  STORAGE_KEYS,
  type HardwareProduct,
  type MemberRecord,
  type OrderRecord,
  type ProductCategory,
  type TrackingRequestRecord,
} from '@/lib/store-data';

function readStoredJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function HomePage() {
  const [products, setProducts] = useState<HardwareProduct[]>(INITIAL_PRODUCTS);
  const [members, setMembers] = useState<MemberRecord[]>(INITIAL_MEMBERS);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [trackingRequests, setTrackingRequests] =
    useState<TrackingRequestRecord[]>(INITIAL_REQUESTS);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<
    ProductCategory | 'all'
  >('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<DrawerMode>('cart');
  const [activeLookupCode, setActiveLookupCode] = useState('PS-1042');
  const [hasHydrated, setHasHydrated] = useState(false);

  // Hydrate persisted state asynchronously on mount & keep in sync across tabs
  useEffect(() => {
    const hydrateFromStorage = () => {
      const savedMembers = readStoredJson<MemberRecord[]>(
        STORAGE_KEYS.members,
        INITIAL_MEMBERS
      );
      const savedOrders = readStoredJson<OrderRecord[]>(
        STORAGE_KEYS.orders,
        INITIAL_ORDERS
      );
      const savedRequests = readStoredJson<TrackingRequestRecord[]>(
        STORAGE_KEYS.requests,
        INITIAL_REQUESTS
      );
      const savedStockMap = readStoredJson<Record<string, number>>(
        STORAGE_KEYS.products,
        {}
      );
      const savedCartIds = readStoredJson<
        { productId: string; quantity: number }[]
      >(STORAGE_KEYS.cart, []);

      setMembers(savedMembers);
      setOrders(savedOrders);
      setTrackingRequests(savedRequests);

      if (Object.keys(savedStockMap).length > 0) {
        setProducts(
          INITIAL_PRODUCTS.map((p) => ({
            ...p,
            stock:
              typeof savedStockMap[p.id] === 'number'
                ? savedStockMap[p.id]
                : p.stock,
          }))
        );
      }

      if (savedCartIds.length > 0) {
        const restoredCart: CartItem[] = [];
        for (const entry of savedCartIds) {
          const found = INITIAL_PRODUCTS.find((p) => p.id === entry.productId);
          if (found && entry.quantity > 0) {
            restoredCart.push({ product: found, quantity: entry.quantity });
          }
        }
        setCartItems(restoredCart);
      }

      setHasHydrated(true);
    };

    const timer = window.setTimeout(hydrateFromStorage, 0);
    window.addEventListener('storage', hydrateFromStorage);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('storage', hydrateFromStorage);
    };
  }, []);

  // Persist updates once hydrated
  useEffect(() => {
    if (!hasHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.members, JSON.stringify(members));
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
      window.localStorage.setItem(
        STORAGE_KEYS.requests,
        JSON.stringify(trackingRequests)
      );
      const stockMap: Record<string, number> = {};
      for (const prod of products) {
        stockMap[prod.id] = prod.stock;
      }
      window.localStorage.setItem(
        STORAGE_KEYS.products,
        JSON.stringify(stockMap)
      );
      window.localStorage.setItem(
        STORAGE_KEYS.cart,
        JSON.stringify(
          cartItems.map((i) => ({
            productId: i.product.id,
            quantity: i.quantity,
          }))
        )
      );
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [hasHydrated, members, orders, trackingRequests, products, cartItems]);

  const handleAddToCart = (product: HardwareProduct) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: Math.min(item.quantity + 1, product.stock),
              }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateCartQuantity = (productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleRegisterMember = (payload: {
    fullName: string;
    phone: string;
    address: string;
    postalCode?: string;
    source: 'checkout' | 'signup';
  }): MemberRecord => {
    const cleanPhone = payload.phone.replace(/\D/g, '');
    const existing = members.find(
      (m) => m.phone.replace(/\D/g, '') === cleanPhone
    );

    if (existing) {
      const updated: MemberRecord = {
        ...existing,
        fullName: payload.fullName,
        address: payload.address,
        postalCode: payload.postalCode || existing.postalCode,
      };
      setMembers((prev) =>
        prev.map((m) => (m.id === existing.id ? updated : m))
      );
      return updated;
    }

    const nowDate = new Date().toLocaleDateString('fa-IR');
    const created: MemberRecord = {
      id: `mem-${Date.now()}`,
      fullName: payload.fullName,
      phone: payload.phone,
      address: payload.address,
      postalCode: payload.postalCode,
      registeredAt: nowDate,
      source: payload.source,
    };
    setMembers((prev) => [created, ...prev]);
    return created;
  };

  const handleCompleteOrder = ({
    member,
    cardMasked,
  }: {
    member: MemberRecord;
    cardMasked: string;
  }): OrderRecord => {
    const subtotal = cartItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const shippingFee = subtotal >= 30000000 ? 0 : 350000;
    const total = subtotal + shippingFee;
    const randomCode = Math.floor(2000 + Math.random() * 7999);
    const trackingCode = `PS-${randomCode}`;
    const paymentRef = String(
      Math.floor(1000000000 + Math.random() * 8999999999)
    );
    const timestamp = `${new Date().toLocaleDateString(
      'fa-IR'
    )} · ${new Date().toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;

    const newOrder: OrderRecord = {
      id: `ord-${Date.now()}`,
      trackingCode,
      paymentRef,
      cardMasked,
      memberId: member.id,
      customerName: member.fullName,
      customerPhone: member.phone,
      customerAddress: member.address,
      items: cartItems.map((c) => ({
        productId: c.product.id,
        name: c.product.name,
        quantity: c.quantity,
        unitPrice: c.product.price,
      })),
      subtotal,
      shippingFee,
      total,
      status: 'pending',
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    setProducts((prev) =>
      prev.map((prod) => {
        const bought = cartItems.find((i) => i.product.id === prod.id);
        if (!bought) return prod;
        return {
          ...prod,
          stock: Math.max(0, prod.stock - bought.quantity),
        };
      })
    );

    setOrders((prev) => [newOrder, ...prev]);
    setCartItems([]);
    setActiveLookupCode(trackingCode);
    return newOrder;
  };

  const handleCreateTrackingRequest = (payload: {
    trackingCode: string;
    customerName: string;
    phone: string;
    subject: string;
    message: string;
  }): TrackingRequestRecord => {
    const timestamp = `${new Date().toLocaleDateString(
      'fa-IR'
    )} · ${new Date().toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
    const reqNum = 203 + trackingRequests.length;
    const newReq: TrackingRequestRecord = {
      id: `req-${Date.now()}`,
      requestCode: `REQ-${reqNum}`,
      trackingCode: payload.trackingCode,
      customerName: payload.customerName,
      phone: payload.phone,
      subject: payload.subject,
      message: payload.message,
      status: 'open',
      createdAt: timestamp,
    };
    setTrackingRequests((prev) => [newReq, ...prev]);
    return newReq;
  };

  const jumpToTrackOrder = (trackingCode: string) => {
    setActiveLookupCode(trackingCode);
    const trackingEl = document.getElementById('tracking');
    if (trackingEl) {
      trackingEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <StoreHeader
        cartCount={cartCount}
        onOpenCart={() => {
          setDrawerMode('cart');
          setDrawerOpen(true);
        }}
        onOpenSignup={() => {
          setDrawerMode('signup');
          setDrawerOpen(true);
        }}
      />

      <main className="flex-1">
        <WavyHeroSlider
          onSelectCategory={(cat) => setSelectedCategory(cat)}
          onOpenMemberRegister={() => {
            setDrawerMode('signup');
            setDrawerOpen(true);
          }}
        />

        <ProductCatalog
          products={products}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onAddToCart={handleAddToCart}
        />

        <OrderTrackingSection
          orders={orders}
          activeLookupCode={activeLookupCode}
          onCreateTrackingRequest={handleCreateTrackingRequest}
        />
      </main>

      <StoreFooter />

      <MobileBottomNav
        cartCount={cartCount}
        onOpenCart={() => {
          setDrawerMode('cart');
          setDrawerOpen(true);
        }}
      />

      <CartGatewayDrawer
        key={drawerOpen ? 'drawer-open' : 'drawer-closed'}
        isOpen={drawerOpen}
        step={drawerMode}
        onChangeStep={setDrawerMode}
        onClose={() => setDrawerOpen(false)}
        cartItems={cartItems}
        members={members}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onRegisterMember={handleRegisterMember}
        onCompleteOrder={handleCompleteOrder}
        onTrackNewOrder={jumpToTrackOrder}
      />
    </div>
  );
}
