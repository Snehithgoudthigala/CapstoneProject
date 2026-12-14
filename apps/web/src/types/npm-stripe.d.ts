declare module 'npm:stripe' {
  import Stripe from 'stripe';
  const StripeCtor: typeof Stripe;
  export default StripeCtor;
}
