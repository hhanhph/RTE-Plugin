const path = require('path');
const webpack = require('webpack');
const Dotenv = require('dotenv-webpack');
const pkg = require('./package.json');

module.exports = {
  mode: 'production',
  entry: [
    path.resolve(__dirname, 'src/styles.css'),
    path.resolve(__dirname, `src/${pkg.entry}.tsx`),
  ],
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: pkg.output,
    libraryTarget: 'system',
  },
  module: {
    rules: [
      {
        test: /\.(ts|tsx|jsx?)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: [
              ['@babel/preset-react', { runtime: 'automatic' }],
              ['@babel/preset-typescript', { isTSX: true, allExtensions: true }],
            ],
          },
        },
      },
      {
        test: /\.css$/,
        use: [
          'style-loader',
          'css-loader',
          'postcss-loader',
        ],
      },
      {
        test: /\.svg$/,
        use: ['@svgr/webpack'],
      },
    ],
  },
  plugins: [
    new Dotenv(),
    new webpack.DefinePlugin({
      'process.env.BUILDER_API_KEY': JSON.stringify(process.env.BUILDER_API_KEY || ''),
    }),
  ],
  externals: [
    '@builder.io/react',
    '@builder.io/app-context',
    'react',
    'react-dom',
  ],
  resolve: {
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.svg'],
  },
  devServer: {
    port: 1268,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Private-Network': 'true',
    },
  },
  devtool: 'source-map',
  performance: {
    maxAssetSize: 300000,
    maxEntrypointSize: 300000,
  },
};

