// @ts-check
import {useParams} from 'react-router-dom';
import Products from './Products.jsx';
import ProductDetail from './ProductDetail.jsx';
import './Products.css';

// Share the presentation and its styles across both ends of a product transition.
export default function ProductPages() {
  return useParams().slug ? <ProductDetail /> : <Products />;
}
