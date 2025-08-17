import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import nhost from './nhost';

const httpLink = createHttpLink({
  uri: 'https://xxxx-xxxx.nhost.run/v1/graphql', // replace with your Hasura endpoint
});

const authLink = setContext(async (_, { headers }) => {
  const session = nhost.auth.getSession();
  const token = session?.accessToken || '';
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : '',
    },
  };
});

const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
});

export default client;
