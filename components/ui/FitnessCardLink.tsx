import Image from 'next/image';
import Link from 'next/link';
import FitnessIcon from './FitnessIcon';

type FitnessDiscipline = 'wrestlers' | 'crossfit' | 'martial-arts';

type Props = {
  href: string;
  title: string;
  detail: string;
  discipline: FitnessDiscipline;
};

export default function FitnessCardLink({ href, title, detail, discipline }: Props) {
  return (
    <Link href={href} className="fitness-card-link" data-discipline={discipline}>
      <span className="fitness-card-link__media">
        <Image
          src={`/images/categories/${discipline}.webp`}
          alt=""
          fill
          className="fitness-card-link__photo"
          loading={discipline === 'wrestlers' ? 'eager' : undefined}
        />
      </span>
      <span className="fitness-card-link__copy">
        <span className="fitness-card-link__title">{title}</span>
        <span className="fitness-card-link__detail">{detail}</span>
      </span>
      <FitnessIcon name="chevron" className="fitness-card-link__chevron" />
    </Link>
  );
}
