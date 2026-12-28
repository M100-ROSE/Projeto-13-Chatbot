class Router {
  constructor() {
    this.stack = [];
  }

  add(method, routePath, ...handlers) {
    const normalized = routePath === '/' ? '/' : routePath.replace(/\/+$/, '');
    const keys = [];
    const pattern = normalized === '/'
      ? '^/$'
      : '^' + normalized.replace(/:([^/]+)/g, (_, key) => {
        keys.push(key);
        return '([^/]+)';
      }) + '/?$';

    this.stack.push({
      method: method.toUpperCase(),
      regex: new RegExp(pattern),
      keys,
      handlers,
    });
  }

  get(routePath, ...handlers) {
    this.add('GET', routePath, ...handlers);
  }

  post(routePath, ...handlers) {
    this.add('POST', routePath, ...handlers);
  }

  put(routePath, ...handlers) {
    this.add('PUT', routePath, ...handlers);
  }

  delete(routePath, ...handlers) {
    this.add('DELETE', routePath, ...handlers);
  }

  middleware() {
    return async (ctx, next) => {
      const matched = this.stack.find(
        (route) => route.method === ctx.method && route.regex.test(ctx.path)
      );
      if (!matched) {
        return next();
      }

      const result = ctx.path.match(matched.regex);
      ctx.params = {};
      matched.keys.forEach((key, index) => {
        ctx.params[key] = decodeURIComponent(result[index + 1]);
      });

      const dispatch = async (index) => {
        if (index >= matched.handlers.length) return;
        await matched.handlers[index](ctx, () => dispatch(index + 1));
      };

      await dispatch(0);
    };
  }
}

module.exports = { Router };
