import { BuilderContentReference, BuilderResponseBaseData, ModelShape } from '@goldenhippo/builder-types';
import { BuilderContent } from '@builder.io/sdk';
import { BuilderProductTagContent } from './product-tag.model';
import { BuilderProductCategoryContent } from './product-category.model';
import { BuilderIngredientContent } from './product-ingredient.model';
import { BuilderProductUseCaseContent } from './product-use-case.model';

interface ProductModelProps {
  ingredientsModelId: string;
  categoryModelId: string;
  tagModelId: string;
  useCaseModelId: string;
}

export const createProductModel = (request: ProductModelProps): ModelShape => {
  return {
    name: 'product',
    displayName: 'Product',
    kind: 'data',
    helperText: 'Product Catalog',
    contentTitleField: 'name',
    fields: [
      {
        name: 'displayName',
        friendlyName: 'Display Name',
        type: 'text',
        required: true,
        localized: true,
        defaultCollapsed: true,
        helperText: 'This is the name that will be displayed to the customer',
      },
      {
        name: 'featuredImage',
        friendlyName: 'Featured Image',
        helperText: 'Displayed on the product card',
        defaultCollapsed: true,
        type: 'file',
        showTemplatePicker: true,
        allowedFileTypes: ['jpeg', 'png', 'svg', 'webp'],
      },
      {
        name: 'emojis',
        friendlyName: 'Emojis List',
        helperText: 'Emoji shown on the flavor selector and used for the add-to-cart confetti.',
        defaultCollapsed: true,
        type: 'Tags',
        required: false,
      },
      {
        name: 'secondaryImage',
        friendlyName: 'Secondary Image',
        helperText: 'Displayed on the product card hover for some grids',
        defaultCollapsed: true,
        type: 'file',
        showTemplatePicker: true,
        allowedFileTypes: ['jpeg', 'png', 'svg', 'webp'],
      },
      {
        name: 'subHeading',
        defaultCollapsed: true,
        friendlyName: 'Product Headline',
        helperText: 'Subheading (tagline) for the product, displayed on the product card',
        type: 'text',
        localized: true,
      },
      {
        name: 'gridTagline',
        defaultCollapsed: true,
        friendlyName: 'Grid Tagline',
        helperText:
          'By default, we use the Product Headline field. Use this to override the tagline when' +
          ' displayed on the product grid.',
        type: 'text',
        required: false,
        localized: true,
      },
      {
        name: 'gridDescription',
        defaultCollapsed: true,
        friendlyName: 'Grid Description',
        helperText: 'A small description, used on some product grids as an additional sub-heading or tagline.',
        type: 'text',
        required: false,
        localized: true,
      },
      {
        name: 'shortDescription',
        defaultCollapsed: true,
        friendlyName: 'Short Description',
        helperText: 'Short description of the product, typically displayed on the PDP',
        type: 'html',
        required: false,
        localized: true,
      },
      {
        name: 'recommendationBlurb',
        defaultCollapsed: true,
        friendlyName: 'Recommendation Blurb',
        helperText: 'Short blurb displayed when this product is surfaced as a recommendation.',
        type: 'text',
        required: false,
        localized: true,
      },
      {
        name: 'quote',
        friendlyName: 'Quote',
        defaultCollapsed: true,
        helperText: 'A quote provided by the brand guru or spokesperson',
        type: 'html',
        localized: true,
        required: false,
      },
      {
        name: 'packagingLabels',
        friendlyName: 'Packaging Labels',
        defaultCollapsed: true,
        type: 'object',
        helperText: 'Labels describing the product packaging (e.g. Jar, Bottle, Pouch)',
        subFields: [
          {
            name: 'singular',
            friendlyName: 'Singular',
            defaultCollapsed: true,
            type: 'text',
            required: true,
            localized: true,
            helperText: 'Provides the name of the packaging for single product (e.g. Unit, Jar, etc.)',
          },
          {
            name: 'plural',
            defaultCollapsed: true,
            friendlyName: 'Plural',
            type: 'text',
            required: true,
            localized: true,
            helperText:
              'Provides the name of the packaging for multiple quantities of the product (e.g. Units, Jars, etc.)',
          },
        ],
      },
      {
        name: 'hidden',
        friendlyName: 'Hide Product',
        type: 'boolean',
        required: false,
        localized: true,
        defaultCollapsed: true,
        helperText: 'When true, this product will not be displayed in product grids or search results for this locale',
      },
      {
        name: 'isGroupDefault',
        friendlyName: 'Group Default',
        type: 'boolean',
        required: false,
        localized: false,
        defaultValue: false,
        defaultCollapsed: true,
        // This field is hidden from Builder because the UX to set default can be little complicated. Our plugin makes it clear which product is the default within a group.
        hidden: true,
        helperText: 'When true, this product is the default selection within its product group.',
      },
      {
        name: 'outOfStock',
        friendlyName: 'Out of Stock',
        type: 'boolean',
        required: false,
        defaultCollapsed: true,
        helperText:
          'Indicates whether this product is currently out of stock. When true, this product is not eligible for purchase.',
      },
      {
        name: 'cartOutOfStock',
        friendlyName: 'Out of Stock (Site)',
        type: 'boolean',
        required: false,
        defaultCollapsed: true,
        helperText:
          'Indicates that this product should be presented as out of stock on the site, even if it is not truly out of stock. ' +
          'This is used as an override for special cases where the product should not be purchasable on the site while remaining purchasable elsewhere.',
      },
      {
        name: 'upc',
        defaultCollapsed: true,
        friendlyName: 'UPC Code',
        type: 'text',
        required: false,
        helperText: 'The UPC code of this product',
      },
      {
        name: 'reviews',
        friendlyName: 'Review Data',
        helperText:
          'Stores review data for this product. These values are automatically generated and should not be modified.',
        type: 'object',
        defaultCollapsed: true,
        subFields: [
          {
            name: 'id',
            defaultCollapsed: true,
            friendlyName: 'Review ID',
            type: 'text',
            required: true,
            localized: false,
            helperText: 'ID used by the review service to identify this product. Do not modify this value.',
          },
          {
            defaultCollapsed: true,
            name: 'count',
            friendlyName: 'Review Count',
            type: 'number',
            defaultValue: 0,
            required: true,
            localized: false,
            helperText:
              'The number of reviews for this product. This value is automatically updated by the review service.',
          },
          {
            name: 'averageRating',
            friendlyName: 'Average Rating',
            type: 'number',
            defaultCollapsed: true,
            defaultValue: 0,
            required: true,
            localized: false,
            helperText:
              'The average rating for this product. This value is automatically updated by the review service.',
          },
          {
            name: 'globalFiveStarReviews',
            type: 'number',
            friendlyName: 'Global Five Star Reviews',
            required: false,
            helperText: '',
            hidden: false,
            defaultCollapsed: true,
            defaultValue: 0,
          },
        ],
      },
      {
        name: 'tags',
        friendlyName: 'Tags',
        type: 'list',
        localized: true,
        defaultCollapsed: true,
        helperText: 'Tags used to cross-reference products and enable filtering (e.g. "New", "Best Seller")',
        subFields: [
          {
            type: 'reference',
            modelId: request.tagModelId,
            name: 'tag',
            friendlyName: 'Tag',
            copyOnAdd: false,
            defaultCollapsed: true,
            helperText: 'Select a product tag',
          },
        ],
      },
      {
        name: 'categories',
        friendlyName: 'Categories',
        type: 'list',
        localized: true,
        defaultCollapsed: true,
        helperText: 'Categories this product belongs to, used for navigation and filtering',
        subFields: [
          {
            type: 'reference',
            modelId: request.categoryModelId,
            name: 'category',
            friendlyName: 'Category',
            copyOnAdd: false,
            defaultCollapsed: true,
            helperText: 'Select a product category',
          },
        ],
      },
      {
        name: 'ingredients',
        friendlyName: 'Ingredients',
        type: 'list',
        localized: true,
        defaultCollapsed: true,
        helperText: 'Key ingredients in this product, displayed on product detail pages',
        subFields: [
          {
            type: 'reference',
            modelId: request.ingredientsModelId,
            name: 'ingredient',
            friendlyName: 'Ingredient',
            copyOnAdd: false,
            defaultCollapsed: true,
            helperText: 'Select an ingredient',
          },
        ],
      },
      {
        name: 'useCases',
        defaultCollapsed: true,
        friendlyName: 'Use Cases',
        type: 'list',
        localized: true,
        helperText: 'Goals or health benefits this product supports, used for filtering and recommendations',
        subFields: [
          {
            type: 'reference',
            modelId: request.useCaseModelId,
            name: 'useCase',
            friendlyName: 'Use Case',
            copyOnAdd: false,
            defaultCollapsed: true,
            helperText: 'Select a use case',
          },
        ],
      },
      {
        name: 'featuredIngredients',
        friendlyName: 'Featured Ingredients',
        type: 'object',
        required: false,
        defaultCollapsed: true,
        helperText: 'Showcases hero ingredients on the product detail page with imagery and descriptions',
        subFields: [
          {
            name: 'featuredIngredientsHeading',
            friendlyName: 'Featured Ingredients Heading',
            type: 'text',
            required: false,
            localized: true,
            defaultCollapsed: true,
            helperText: 'The heading displayed above the featured ingredients list',
          },
          {
            name: 'featuredIngredient',
            friendlyName: 'Featured Ingredient',
            type: 'list',
            required: false,
            copyOnAdd: true,
            defaultCollapsed: true,
            subFields: [
              {
                name: 'featuredIngredientImage',
                friendlyName: 'Featured Ingredient Image',
                type: 'file',
                required: false,
                localized: true,
                defaultCollapsed: true,
                allowedFileTypes: ['jpeg', 'png', 'svg', 'webp', 'gif'],
                helperText: 'Image representing this featured ingredient',
              },
              {
                name: 'featuredIngredientTitle',
                friendlyName: 'Featured Ingredient Title',
                type: 'text',
                required: false,
                localized: true,
                defaultCollapsed: true,
                helperText: 'Display name for this featured ingredient',
              },
              {
                name: 'featuredIngredientDescription',
                friendlyName: 'Featured Ingredient Description',
                type: 'html',
                required: false,
                localized: true,
                defaultCollapsed: true,
                helperText: 'Description of this featured ingredient',
              },
            ],
          },
        ],
      },
      {
        name: 'featuredIconLabels',
        friendlyName: 'Featured Icon Labels',
        type: 'object',
        required: false,
        defaultCollapsed: true,
        helperText: 'Showcases featured icons with titles on the product detail page',
        subFields: [
          {
            name: 'featuredIconLabel',
            friendlyName: 'Featured Icon Label',
            type: 'list',
            required: false,
            copyOnAdd: true,
            defaultCollapsed: true,
            subFields: [
              {
                name: 'featuredIconImage',
                friendlyName: 'Featured Icon Image',
                type: 'file',
                required: false,
                localized: true,
                defaultCollapsed: true,
                allowedFileTypes: ['jpeg', 'png', 'svg', 'webp', 'gif'],
                helperText: 'Icon image displayed for this featured icon label',
              },
              {
                name: 'featuredIconTitle',
                friendlyName: 'Featured Icon Title',
                type: 'text',
                required: false,
                localized: true,
                defaultCollapsed: true,
                helperText: 'Title displayed alongside this featured icon',
              },
              {
                name: 'featuredIconDescription',
                friendlyName: 'Featured Icon Description',
                type: 'html',
                required: false,
                localized: true,
                defaultCollapsed: true,
                helperText: 'Description displayed alongside this featured icon',
              },
              {
                name: 'altText',
                friendlyName: 'Alt Text',
                type: 'text',
                required: false,
                localized: true,
                defaultCollapsed: true,
                helperText: 'Alternative text for the icon image, used for accessibility',
              },
            ],
          },
        ],
      },
      {
        name: 'whatsInside',
        friendlyName: "What's Inside Accordion Items",
        type: 'object',
        required: false,
        defaultCollapsed: true,
        helperText: "Accordion items detailing what's inside the product (ingredients, components, etc.)",
        subFields: [
          {
            name: 'whatsInsideItems',
            friendlyName: "What's Inside Accordion Items",
            type: 'list',
            required: false,
            copyOnAdd: true,
            defaultCollapsed: true,
            subFields: [
              {
                name: 'title',
                friendlyName: 'Title',
                type: 'text',
                required: false,
                localized: true,
                defaultCollapsed: true,
                helperText: 'The title shown in the accordion header',
              },
              {
                name: 'description',
                type: 'html',
                required: false,
                localized: true,
                defaultCollapsed: true,
                helperText: 'The content shown when the accordion is expanded',
              },
            ],
          },
        ],
      },
      {
        name: 'faqs',
        friendlyName: 'FAQ Accordion Items',
        type: 'object',
        required: false,
        defaultCollapsed: true,
        helperText: 'Frequently asked questions displayed in an accordion on the product detail page',
        subFields: [
          {
            name: 'faqItem',
            type: 'list',
            required: false,
            copyOnAdd: true,
            defaultCollapsed: true,
            subFields: [
              {
                name: 'faqTitle',
                friendlyName: 'FAQ Title',
                type: 'text',
                required: false,
                localized: true,
                defaultCollapsed: true,
                helperText: 'The question shown in the accordion header',
              },
              {
                name: 'faqDescription',
                type: 'html',
                required: false,
                localized: true,
                defaultCollapsed: true,
                helperText: 'The answer shown when the accordion is expanded',
              },
            ],
          },
        ],
      },
      {
        name: 'supplementFacts',
        friendlyName: 'Supplement Facts',
        type: 'object',
        required: false,
        defaultCollapsed: true,
        helperText: 'Supplement facts labels displayed on the product detail page',
        subFields: [
          {
            name: 'supplementFactsLabel',
            friendlyName: 'Supplement Facts Label',
            type: 'list',
            required: false,
            copyOnAdd: true,
            defaultCollapsed: true,
            subFields: [
              {
                name: 'supplementFactsLabelTitle',
                friendlyName: 'Supplement Facts Label Title',
                type: 'text',
                required: false,
                localized: true,
                defaultCollapsed: true,
                helperText: 'Title for this supplement facts label (e.g. flavor or variant name)',
              },
              {
                name: 'supplementFactsLabelHtml',
                friendlyName: 'Supplement Facts Label HTML',
                type: 'html',
                required: false,
                localized: true,
                defaultCollapsed: true,
                helperText: 'HTML content of the supplement facts label',
              },
            ],
          },
        ],
      },
      {
        name: 'servingsPerUnit',
        friendlyName: 'Servings Per Unit',
        type: 'number',
        defaultValue: undefined,
        required: false,
        defaultCollapsed: true,
        localized: false,
        helperText:
          'Typical number of servings (or doses, days of supply) per unit. Used to auto-calculate default' +
          ' subscription frequency for funnel offers (servingsPerUnit × quantity). Defaults to 30 if not set.',
      },
      {
        name: 'name',
        friendlyName: 'Name',
        type: 'text',
        required: true,
        defaultCollapsed: true,
        localized: false,
        helperText: 'Internal name for the product, used for identification in the CMS',
      },
      {
        name: 'components',
        friendlyName: 'Bundle Components',
        type: 'list',
        required: false,
        defaultCollapsed: false,
        helperText: 'The individual products included in this bundle',
        showIf: `return options.get('gh')?.get("type") === 'Bundle'`,
        subFields: [
          {
            name: 'slug',
            friendlyName: 'Slug',
            type: 'text',
            required: true,
            defaultCollapsed: false,
            helperText: 'The unique identifier for this bundle component',
          },
          {
            name: 'displayName',
            friendlyName: 'Display Name',
            type: 'text',
            localized: true,
            defaultCollapsed: false,
            helperText: 'The name shown for this component on the product page',
          },
          {
            name: 'description',
            friendlyName: 'Description',
            type: 'html',
            required: false,
            defaultCollapsed: false,
            helperText: 'Use this to provide a description display beneath this component on the offer selector.',
          },
        ],
      },
      {
        name: 'gh',
        friendlyName: 'Golden Hippo Integration Data',
        helperText: 'Stores integration data for Golden Hippo. Do not modify any of these values.',
        type: 'object',
        subFields: [
          {
            name: 'slug',
            friendlyName: 'Page Slug',
            type: 'text',
            required: true,
            localized: false,
            defaultCollapsed: true,
            helperText:
              'This is the URL slug for this product. This value is unique and required for cross-environment' +
              ' development. Do not modify this value.',
          },
          {
            name: 'productionId',
            friendlyName: 'Production ID',
            type: 'text',
            required: true,
            localized: false,
            defaultCollapsed: true,
            helperText:
              'This is the unique identifier for this product in the production environment. Do not modify this value.',
          },
          {
            name: 'type',
            friendlyName: 'Product Type',
            type: 'select',
            required: true,
            localized: false,
            defaultCollapsed: true,
            enum: ['Product', 'Bundle', 'Trial Size'],
            defaultValue: 'Product',
            helperText: 'Determines how this product is handled — Product, Bundle, or Trial Size',
          },
        ],
        defaultCollapsed: true,
        localized: false,
      },
    ],
  };
};

export type BuilderProductContent = BuilderContent &
  Partial<{
    data: {
      name: string;
      displayName: string;
      featuredImage?: string;
      emojis?: string[];
      secondaryImage?: string;
      subHeading?: string;
      gridTagline?: string;
      gridDescription?: string;
      shortDescription?: string;
      recommendationBlurb?: string;
      quote?: string;
      packagingLabels?: {
        singular: string;
        plural: string;
      };
      hidden?: boolean;
      isGroupDefault?: boolean;
      outOfStock?: boolean;
      cartOutOfStock?: boolean;
      upc?: string;
      servingsPerUnit?: number;
      reviews?: {
        id: string;
        count: number;
        averageRating: number;
        globalFiveStarReviews: number;
      };
      tags?: {
        tag: BuilderContentReference<BuilderProductTagContent['data']>;
      }[];
      categories?: {
        category: BuilderContentReference<BuilderProductCategoryContent['data']>;
      }[];
      ingredients?: {
        ingredient: BuilderContentReference<BuilderIngredientContent['data']>;
      }[];
      useCases?: {
        useCase: BuilderContentReference<BuilderProductUseCaseContent['data']>;
      }[];
      components?: {
        slug: string;
        displayName?: string;
        description?: string;
      }[];
      featuredIngredients?: {
        featuredIngredientsHeading?: string;
        featuredIngredient?: {
          featuredIngredientImage?: string;
          featuredIngredientTitle?: string;
          featuredIngredientDescription?: string;
        }[];
      };
      featuredIconLabels?: {
        featuredIconLabel?: {
          featuredIconImage?: string;
          featuredIconTitle?: string;
          featuredIconDescription?: string;
          altText?: string;
        }[];
      };
      whatsInside?: {
        whatsInsideItems?: {
          title?: string;
          description?: string;
        }[];
      };
      faqs?: {
        faqItem?: {
          faqTitle?: string;
          faqDescription?: string;
        }[];
      };
      supplementFacts?: {
        supplementFactsLabel?: {
          supplementFactsLabelTitle?: string;
          supplementFactsLabelHtml?: string;
        }[];
      };
      gh: {
        slug: string;
        productionId: string;
        type: 'Product' | 'Bundle' | 'Trial Size';
      };
    } & BuilderResponseBaseData;
  }>;
