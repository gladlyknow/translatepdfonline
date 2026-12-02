'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check, Loader2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';

import {
  TRANSLATE_PRIMARY_CTA_CLASSNAME,
  TRANSLATE_PRIMARY_PRICE_GRADIENT_CLASSNAME,
} from '@/config/translate-ui';
import { Link } from '@/core/i18n/navigation';
import { SmartIcon } from '@/shared/blocks/common';
import { PaymentModal } from '@/shared/blocks/payment/payment-modal';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { useAppContext } from '@/shared/contexts/app';
import { getCookie } from '@/shared/lib/cookie';
import { cn } from '@/shared/lib/utils';
import { Subscription } from '@/shared/models/subscription';
import {
  PricingCurrency,
  PricingItem,
  Pricing as PricingType,
} from '@/shared/types/blocks/pricing';

function getCurrenciesFromItem(item: PricingItem | null): PricingCurrency[] {
  if (!item) return [];
  const defaultCurrency: PricingCurrency = {
    currency: item.currency,
    amount: item.amount,
    price: item.price || '',
    original_price: item.original_price || '',
  };
  if (item.currencies && item.currencies.length > 0) {
    return [defaultCurrency, ...item.currencies];
  }
  return [defaultCurrency];
}

function getInitialCurrency(
  currencies: PricingCurrency[],
  locale: string,
  defaultCurrency: string
): string {
  if (currencies.length === 0) return defaultCurrency;
  if (locale === 'zh') {
    const cnyCurrency = currencies.find(
      (c) => c.currency.toLowerCase() === 'cny'
    );
    if (cnyCurrency) {
      return cnyCurrency.currency;
    }
  }
  return defaultCurrency;
}

export function Pricing({
  section,
  className,
  currentSubscription,
}: {
  section: PricingType;
  className?: string;
  currentSubscription?: Subscription;
}) {
  const locale = useLocale();
  const t = useTranslations('pages.pricing.messages');
  const searchParams = useSearchParams();

  const {
    user,
    setIsShowSignModal,
    setIsShowPaymentModal,
    configs,
  } = useAppContext();

  const [group, setGroup] = useState(() => {
    const currentItem = section.items?.find(
      (i) => i.product_id === currentSubscription?.productId
    );
    const featuredGroup = section.groups?.find((g) => g.is_featured);
    return (
      currentItem?.group || featuredGroup?.name || section.groups?.[0]?.name
    );
  });

  const [pricingItem, setPricingItem] = useState<PricingItem | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [productId, setProductId] = useState<string | null>(null);

  const [itemCurrencies, setItemCurrencies] = useState<
    Record<string, { selectedCurrency: string; displayedItem: PricingItem }>
  >({});

  useEffect(() => {
    if (section.items && section.items.length > 0) {
      const initialCurrencyStates: Record<
        string,
        { selectedCurrency: string; displayedItem: PricingItem }
      > = {};

      section.items.forEach((item) => {
        const currencies = getCurrenciesFromItem(item);
        const selectedCurrency = getInitialCurrency(
          currencies,
          locale,
          item.currency
        );
        const currencyData = currencies.find(
          (c) => c.currency.toLowerCase() === selectedCurrency.toLowerCase()
        );
        const displayedItem = currencyData
          ? {
              ...item,
              currency: currencyData.currency,
              amount: currencyData.amount,
              price: currencyData.price,
              original_price: currencyData.original_price,
              payment_product_id:
                currencyData.payment_product_id || item.payment_product_id,
              payment_providers:
                currencyData.payment_providers || item.payment_providers,
            }
          : item;

        initialCurrencyStates[item.product_id] = {
          selectedCurrency,
          displayedItem,
        };
      });

      setItemCurrencies(initialCurrencyStates);
    }
  }, [section.items, locale]);

  const handleCurrencyChange = (targetProductId: string, currency: string) => {
    const item = section.items?.find((i) => i.product_id === targetProductId);
    if (!item) return;

    const currencies = getCurrenciesFromItem(item);
    const currencyData = currencies.find(
      (c) => c.currency.toLowerCase() === currency.toLowerCase()
    );

    if (currencyData) {
      const displayedItem = {
        ...item,
        currency: currencyData.currency,
        amount: currencyData.amount,
        price: currencyData.price,
        original_price: currencyData.original_price,
        payment_product_id:
          currencyData.payment_product_id || item.payment_product_id,
        payment_providers:
          currencyData.payment_providers || item.payment_providers,
      };

      setItemCurrencies((prev) => ({
        ...prev,
        [targetProductId]: {
          selectedCurrency: currency,
          displayedItem,
        },
      }));
    }
  };

  const handlePayment = async (item: PricingItem) => {
    if (!user) {
      setIsShowSignModal(true);
      return;
    }

    const displayedItem =
      itemCurrencies[item.product_id]?.displayedItem || item;

    if (configs.select_payment_enabled === 'true') {
      setPricingItem(displayedItem);
      setIsShowPaymentModal(true);
    } else {
      handleCheckout(displayedItem, configs.default_payment_provider);
    }
  };

  const getAffiliateMetadata = ({
    paymentProvider,
  }: {
    paymentProvider: string;
  }) => {
    const affiliateMetadata: Record<string, string> = {};

    if (
      configs.affonso_enabled === 'true' &&
      ['stripe', 'creem'].includes(paymentProvider)
    ) {
      const affonsoReferral = getCookie('affonso_referral') || '';
      affiliateMetadata.affonso_referral = affonsoReferral;
    }

    if (
      configs.promotekit_enabled === 'true' &&
      ['stripe'].includes(paymentProvider)
    ) {
      const promotekitReferral =
        typeof window !== 'undefined' && (window as any).promotekit_referral
          ? (window as any).promotekit_referral
          : getCookie('promotekit_referral') || '';
      affiliateMetadata.promotekit_referral = promotekitReferral;
    }

    return affiliateMetadata;
  };

  const handleCheckout = async (
    item: PricingItem,
    paymentProvider?: string
  ) => {
    try {
      if (!user) {
        setIsShowSignModal(true);
        return;
      }

      const affiliateMetadata = getAffiliateMetadata({
        paymentProvider: paymentProvider || '',
      });

      const params = {
        product_id: item.product_id,
        currency: item.currency,
        locale: locale || 'en',
        payment_provider: paymentProvider || '',
        metadata: affiliateMetadata,
      };

      setIsLoading(true);
      setProductId(item.product_id);

      const response = await fetch('/api/payment/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      });

      if (response.status === 401) {
        setIsLoading(false);
        setProductId(null);
        setPricingItem(null);
        setIsShowSignModal(true);
        return;
      }

      if (!response.ok) {
        throw new Error(`request failed with status ${response.status}`);
      }

      const { code, message, data } = await response.json();
      if (code !== 0) {
        throw new Error(message);
      }

      const { checkoutUrl } = data;
      if (!checkoutUrl) {
        throw new Error('checkout url not found');
      }

      window.location.href = checkoutUrl;
    } catch (e: any) {
      console.log('checkout failed: ', e);
      const msg = String(e?.message ?? e ?? '').trim();
      const lower = msg.toLowerCase();
      const prefix = 'checkout failed:';
      toast.error(
        lower.startsWith(prefix) ? msg : `${prefix} ${msg || 'unknown error'}`
      );

      setIsLoading(false);
      setProductId(null);
    }
  };

  useEffect(() => {
    if (section.items) {
      const featuredItem = section.items.find((i) => i.is_featured);
      setProductId(featuredItem?.product_id || section.items[0]?.product_id);
      setIsLoading(false);
    }
  }, [section.items]);

  useEffect(() => {
    const g = searchParams.get('group');
    if (!g || !section.groups?.length) return;
    if (section.groups.some((x) => x.name === g)) {
      setGroup(g);
    }
  }, [searchParams, section.groups]);

  const activeCount =
    section.items?.filter((item) => !item.group || item.group === group)
      .length ?? 3;
  const gridColsClass =
    activeCount === 1
      ? 'max-w-md md:grid-cols-1'
      : activeCount === 2
        ? 'max-w-4xl md:grid-cols-2'
        : 'max-w-6xl md:grid-cols-3';

  return (
    <section
      id={section.id}
      className={cn('py-12 md:py-20', section.className, className)}
    >
      <div className="container">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl lg:text-5xl">
            {section.title || section.sr_only_title}
          </h1>
          {section.description ? (
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              {section.description}
            </p>
          ) : null}
        </div>

        {section.groups && section.groups.length > 0 ? (
          <div className="mx-auto mt-8 mb-12 flex w-full justify-center">
            <Tabs value={group} onValueChange={setGroup}>
              <TabsList className="h-auto flex-wrap gap-1 rounded-lg border border-border bg-muted/60 p-1">
                {section.groups.map((item, i) => (
                  <TabsTrigger
                    key={i}
                    value={item.name || ''}
                    className="rounded-md px-3.5 py-1.5 text-xs font-medium sm:text-sm"
                  >
                    <span>{item.title}</span>
                    {item.label ? (
                      <Badge
                        variant="secondary"
                        className="ml-1.5 rounded bg-primary/10 px-1.5 py-0 text-[10px] font-medium text-primary"
                      >
                        {item.label}
                      </Badge>
                    ) : null}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        ) : null}

        {/* Render all plan cards in SSR DOM (inactive groups hidden via CSS) so crawlers & AI engines index full pricing */}
        <div className={cn('mx-auto grid w-full gap-6', gridColsClass)}>
          {section.items?.map((item: PricingItem, idx) => {
            const isHiddenGroup = Boolean(item.group && item.group !== group);
            const isCurrentPlan = Boolean(
              currentSubscription &&
                currentSubscription.productId === item.product_id
            );

            const currencyState = itemCurrencies[item.product_id];
            const displayedItem = currencyState?.displayedItem || item;
            const selectedCurrency =
              currencyState?.selectedCurrency || item.currency;
            const currencies = getCurrenciesFromItem(item);
            const isFeatured = Boolean(item.is_featured || item.label);

            return (
              <Card
                key={item.product_id || idx}
                data-billing-group={item.group || 'default'}
                aria-hidden={isHiddenGroup || undefined}
                className={cn(
                  'relative flex flex-col justify-between rounded-xl border bg-card shadow-2xs',
                  isFeatured
                    ? 'border-foreground/40 ring-1 ring-foreground/10'
                    : 'border-border',
                  isHiddenGroup && 'hidden'
                )}
              >
                {item.label ? (
                  <span className="absolute -top-3 left-6 inline-flex items-center rounded-md bg-foreground px-2.5 py-0.5 text-[11px] font-medium text-background">
                    {item.label}
                  </span>
                ) : null}

                <CardHeader className="pb-4">
                  <CardTitle className="font-semibold">
                    <h2 className="text-base font-semibold text-foreground">
                      {item.title}
                    </h2>
                  </CardTitle>

                  <div className="mt-3 flex flex-wrap items-baseline gap-2">
                    {displayedItem.original_price ? (
                      <span className="text-sm text-muted-foreground line-through tabular-nums">
                        {displayedItem.original_price}
                      </span>
                    ) : null}

                    <span
                      className={cn(
                        'text-3xl font-semibold',
                        TRANSLATE_PRIMARY_PRICE_GRADIENT_CLASSNAME
                      )}
                    >
                      {displayedItem.price}
                    </span>

                    {displayedItem.currency?.toUpperCase() === 'USD' ? (
                      <span className="text-xs font-medium text-muted-foreground uppercase">
                        USD
                      </span>
                    ) : null}

                    {displayedItem.unit ? (
                      <span className="text-sm text-muted-foreground">
                        {displayedItem.unit}
                      </span>
                    ) : null}

                    {currencies.length > 1 ? (
                      <Select
                        value={selectedCurrency}
                        onValueChange={(currency) =>
                          handleCurrencyChange(item.product_id, currency)
                        }
                      >
                        <SelectTrigger
                          size="sm"
                          className="ml-auto h-7 min-w-[64px] border-border bg-background px-2 text-xs"
                        >
                          <SelectValue placeholder="Currency" />
                        </SelectTrigger>
                        <SelectContent>
                          {currencies.map((currency) => (
                            <SelectItem
                              key={currency.currency}
                              value={currency.currency}
                              className="text-xs"
                            >
                              {currency.currency.toUpperCase()}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : null}
                  </div>

                  {item.description ? (
                    <CardDescription className="mt-2 text-sm leading-6 text-muted-foreground">
                      {item.description}
                    </CardDescription>
                  ) : null}
                  {item.tip ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.tip}
                    </p>
                  ) : null}

                  {isCurrentPlan ? (
                    <Button
                      variant="outline"
                      className="mt-5 h-10 w-full rounded-lg px-4 text-sm font-medium"
                      disabled
                    >
                      <span>{t('current_plan')}</span>
                    </Button>
                  ) : (
                    <Button
                      onClick={() => handlePayment(item)}
                      disabled={isLoading}
                      className={cn(
                        'mt-5 h-10 w-full rounded-lg px-4 text-sm font-medium',
                        TRANSLATE_PRIMARY_CTA_CLASSNAME
                      )}
                    >
                      {isLoading && item.product_id === productId ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          <span>{t('processing')}</span>
                        </>
                      ) : (
                        <>
                          {item.button?.icon ? (
                            <SmartIcon
                              name={item.button.icon as string}
                              className="size-4"
                            />
                          ) : null}
                          <span>{item.button?.title}</span>
                        </>
                      )}
                    </Button>
                  )}
                </CardHeader>

                <CardContent className="flex-1 space-y-4 pt-0">
                  <div className="border-t border-border/80 pt-4">
                    {item.features_title ? (
                      <p className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                        {item.features_title}
                      </p>
                    ) : null}
                    <ul className="space-y-2.5 text-sm text-muted-foreground">
                      {item.features?.map((feat, index) => (
                        <li key={index} className="flex items-start gap-2.5">
                          <Check className="mt-1 size-3.5 shrink-0 text-primary" />
                          <span className="leading-5 text-foreground/90">
                            {feat}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {section.items && section.items.length > 1 ? (
          <div className="mx-auto mt-12 w-full max-w-4xl overflow-hidden rounded-xl border border-border bg-card">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-medium">
                      {section.title || 'Plan'}
                    </th>
                    <th className="px-4 py-3 font-medium">Price</th>
                    <th className="px-4 py-3 font-medium">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {section.items.map((plan: PricingItem, i) => {
                    const st = itemCurrencies[plan.product_id];
                    const shown = st?.displayedItem || plan;
                    return (
                      <tr key={plan.product_id || i}>
                        <td className="px-4 py-3 font-medium text-foreground">
                          {plan.title}
                          {plan.label ? (
                            <span className="ml-2 inline-flex rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                              {plan.label}
                            </span>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 font-semibold tabular-nums text-foreground">
                          {shown.price}
                          {plan.unit ? (
                            <span className="ml-1 text-xs font-normal text-muted-foreground">
                              {plan.unit}
                            </span>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {plan.description || plan.features?.[0] || '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {(section.footnote_usd ||
          section.footnote_summary ||
          section.terms_link_text) && (
          <div className="mx-auto mt-12 max-w-2xl space-y-2.5 border-t border-border/70 pt-8 text-center text-xs leading-6 text-muted-foreground">
            {section.footnote_usd ? <p>{section.footnote_usd}</p> : null}
            {section.footnote_summary ? <p>{section.footnote_summary}</p> : null}
            {section.terms_link_text ? (
              <p>
                <Link
                  href={section.terms_path || '/terms-of-service'}
                  title={section.terms_link_text ?? ''}
                  className="font-medium text-foreground underline underline-offset-4"
                >
                  {section.terms_link_text}
                </Link>
              </p>
            ) : null}
          </div>
        )}
      </div>

      <PaymentModal
        isLoading={isLoading}
        pricingItem={pricingItem}
        onCheckout={(item, paymentProvider) =>
          handleCheckout(item, paymentProvider)
        }
      />
    </section>
  );
}
